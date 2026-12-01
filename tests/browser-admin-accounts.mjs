import assert from 'node:assert/strict'
import fs from 'node:fs'
export function createAccountEditorFixture(users) {
  const state = { fail: false, failStatus: false }
  return { state, async handle(url, method, body, role) {
    if (!url.pathname.startsWith('/api/v1/admin/users')) return null
    if (method === 'PATCH' && state.failStatus) return { status: 503, response: { detail: 'Chưa thể đổi trạng thái tài khoản.' } }
    if (!['POST', 'PUT'].includes(method)) return null
    if (role !== 'admin') return { status: 403, response: { detail: 'Không có quyền.' } }
    if (state.fail) return { status: 503, response: { detail: 'Chưa thể lưu tài khoản.' } }
    const rows = users(), id = Number(url.pathname.split('/').at(-1))
    if (rows.some(u => u.ma !== id && u.email === body.email)) return { status: 409, response: { detail: 'Email đã được sử dụng.' } }
    const old = rows.find(u => u.ma === id)
    if (method === 'PUT' && body.ngayCapNhatMongDoi !== old?.ngayCapNhat) return { status: 409, response: { detail: 'Tài khoản đã được cập nhật.' } }
    assert(!Object.hasOwn(body, 'vaiTro'))
    const { matKhau: _password, ngayCapNhatMongDoi: _expected, ...profile } = body
    const user = { ...old, ...profile, ma: old?.ma ?? 100, vaiTro: 'Student', ngayTao: old?.ngayTao ?? '2026-11-18T00:00:00Z', ngayCapNhat: '2026-11-18T01:00:00Z' }
    if (old) Object.assign(old, user); else rows.push(user)
    return { status: old ? 200 : 201, response: user }
  } }
}
export async function runAccountEditorChecks({ go, click, input, waitFor, evaluate, cdp, login, fixture, calls, errors }) {
  await cdp('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false })
  await go('/admin/students'); await waitFor('location.pathname === "/login"')
  await login('admin@example.com'); await waitFor('location.pathname === "/admin/overview"')
  await click('a[href="/admin/students"]'); await waitFor('document.querySelectorAll(".admin-students-table tbody tr").length === 3')
  const row = '.admin-students-table tr:has(a[href^="/admin/students/11"])'
  const menu = row + ' .admin-account-menu'
  assert(!await evaluate('!!document.querySelector(".admin-account-header button")'), 'Account creation is not exposed to admins')
  assert(!await evaluate('document.querySelector(".admin-students").textContent.includes("Thêm sinh viên")'))
  await click(menu + ' summary')
  assert.equal(await evaluate(`document.querySelector(${JSON.stringify(menu)}).open`), true)
  assert.equal(await evaluate(`document.querySelectorAll(${JSON.stringify(menu + ' .action-menu-items > a, ' + menu + ' .action-menu-items > button, ' + menu + ' .admin-status-button')}).length`), 3)
  await click('.admin-students-table tr:has(a[href^="/admin/students/13"]) .admin-account-menu summary')
  assert.equal(await evaluate('document.querySelectorAll(".admin-account-menu[open]").length'), 1, 'Only one account menu opens at a time')
  assert(!await evaluate('!!document.querySelector(".admin-account-menu[open] .action-menu-items > button")'), 'The menu does not expose student profile editing for admin accounts')
  await cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape' })
  await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape' })
  await waitFor('!document.querySelector(".admin-account-menu[open]")')
  assert(await evaluate('document.activeElement.matches(".admin-account-menu summary")'))
  await click(menu + ' summary')
  await evaluate('document.querySelector(".admin-list-heading").dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }))')
  await waitFor('!document.querySelector(".admin-account-menu[open]")')
  await click(menu + ' summary'); await click(menu + ' .action-menu-items > button')
  await waitFor('!!document.querySelector("dialog[open] .account-editor")')
  assert(!await evaluate('!!document.querySelector(".admin-account-menu[open]")'), 'Editing closes the menu and opens the existing profile')
  assert.equal(await evaluate('document.querySelector("input[name=managedPassword]") === null'), true)
  await input('managedName', 'Tên đã cập nhật')
  fixture.state.fail = true; await click('.account-editor button[type=submit]'); await waitFor('!!document.querySelector(".account-editor-error")')
  assert.equal(await evaluate('document.querySelector("input[name=managedName]").value'), 'Tên đã cập nhật')
  fixture.state.fail = false; await click('.account-editor button[type=submit]'); await waitFor('!document.querySelector("dialog[open]") && document.querySelector(".admin-students-table").textContent.includes("Tên đã cập nhật")')
  await click(menu + ' summary'); await click(menu + ' .action-menu-items > a')
  await waitFor('location.pathname === "/admin/students/11" && document.querySelector(".admin-student-summary h2")?.textContent === "Tên đã cập nhật"')
  await click('.admin-student-details > button.admin-detail-button'); await waitFor('!!document.querySelector("dialog[open]")')
  await input('managedEmail', '0306231303@caothang.edu.vn'); await click('.account-editor button[type=submit]'); await waitFor('document.querySelector(".account-editor-error")?.textContent.includes("Email")')
  await click('dialog .dialog-actions button:first-child'); await waitFor('!document.querySelector("dialog[open]")')
  assert(calls.filter(c => c.method === 'PUT' && c.route.includes('/admin/users/')).every(c => c.body.ngayCapNhatMongDoi && !Object.hasOwn(c.body, 'matKhau')))
  assert(!calls.some(c => c.method === 'DELETE'))
  assert(!calls.some(c => c.method === 'POST' && c.route === '/api/v1/admin/users'), 'The account management UI never creates accounts')
  await click('.admin-back-link'); await waitFor('!!document.querySelector(".admin-account-menu")')
  fixture.state.failStatus = true
  await click(menu + ' summary'); await click(menu + ' .admin-status-button')
  await waitFor('!!document.querySelector(".admin-account-menu[open] .admin-action-error") && !document.querySelector(".admin-account-menu[open] .admin-status-button").disabled')
  assert.equal(await evaluate(`document.querySelector(${JSON.stringify(row + ' .admin-status')}).textContent`), 'Đang hoạt động')
  fixture.state.failStatus = false
  await click(menu + ' .admin-status-button')
  await waitFor(`document.querySelector(${JSON.stringify(row + ' .admin-status')})?.textContent === "Đã vô hiệu hóa" && !document.querySelector(".admin-account-menu[open]")`)
  await click(menu + ' summary')
  assert.equal(await evaluate(`document.querySelector(${JSON.stringify(menu + ' .admin-status-button')}).textContent`), 'Kích hoạt')
  await click(menu + ' .admin-status-button')
  await waitFor(`document.querySelector(${JSON.stringify(row + ' .admin-status')})?.textContent === "Đang hoạt động" && !document.querySelector(".admin-account-menu[open]")`)
  await click(menu + ' summary')
  assert(await evaluate(`(() => { const box = document.querySelector(${JSON.stringify(menu + ' .action-menu-items')}).getBoundingClientRect(); return box.top >= 0 && box.bottom <= innerHeight && box.right <= innerWidth; })()`), 'The table menu stays within the viewport')
  fs.mkdirSync('.backend-integration/screenshots', { recursive: true })
  fs.writeFileSync('.backend-integration/screenshots/admin-account-actions.png', Buffer.from((await cdp('Page.captureScreenshot', { format: 'png' })).data, 'base64'))
  await click(menu + ' .action-menu-items > a'); await waitFor('!!document.querySelector(".admin-student-details")')
  await cdp('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false })
  await click('.admin-student-details > button.admin-detail-button'); await waitFor('!!document.querySelector("dialog[open]")')
  fs.mkdirSync('.backend-integration/screenshots', { recursive: true })
  fs.writeFileSync('.backend-integration/screenshots/admin-account-editor.png', Buffer.from((await cdp('Page.captureScreenshot', { format: 'png' })).data, 'base64'))
  await cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true }); await waitFor('document.documentElement.scrollWidth <= innerWidth + 1')
  assert.deepEqual(errors, [])
  console.log('PASS: no account creation; account action menus, Escape/outside closing, profile editing, retained input on failure, duplicate email, activation/deactivation, visible status failures and protected payloads.')
}
