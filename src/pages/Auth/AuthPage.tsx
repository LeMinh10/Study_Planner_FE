import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Brand } from '../../components/Brand'
import { PasswordInput } from '../../components/PasswordInput'
import { useAuth } from '../../contexts/AuthContext'
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH, registrationErrors, loginErrors, serverLoginErrors, type LoginErrors, type RegistrationField } from '../../auth/validation'
import { roleHome } from '../../auth/session'
import { ApiError } from '../../api/client'
import './LoginPage.css'

export function AuthPage({ register = false }: { register?: boolean }) {
  const auth = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [taiKhoan, setTaiKhoan] = useState('')
  const [studentCode, setStudentCode] = useState('')
  const [schoolName, setSchoolName] = useState('')
  const [className, setClassName] = useState('')
  const [major, setMajor] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<LoginErrors>({})
  const [registrationAttempted, setRegistrationAttempted] = useState(false)
  const registrationInput = { fullName, email, password, studentCode, schoolName, className, major }
  const registrationValues = { ...registrationInput, confirmPassword }
  const registrationValidation = registrationErrors(registrationInput, confirmPassword)
  const registrationIncomplete = register && registrationAttempted && Object.values(registrationValues).some((value) => !value.trim())

  function registrationFieldProps(field: RegistrationField) {
    const invalid = registrationAttempted && !!registrationValidation[field]
    return { 'aria-invalid': invalid, 'aria-describedby': invalid ? (!registrationValues[field].trim() ? 'registration-required-error' : `register-${field}-error`) : undefined }
  }

  function registrationFieldError(field: RegistrationField) {
    return registrationAttempted && !!registrationValues[field].trim() && registrationValidation[field] && <span id={`register-${field}-error`} className="auth-field-error" role="alert">{registrationValidation[field]}</span>
  }
  const notice = location.state?.registered ? 'Đăng ký thành công. Bạn có thể đăng nhập bằng tài khoản vừa tạo.' : auth.notice

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    setError('')
    if (register) {
      setRegistrationAttempted(true)
      const firstField = Object.keys(registrationValidation)[0]
      if (firstField) {
        event.currentTarget.querySelector<HTMLInputElement>(`input[name="${firstField}"]`)?.focus()
        return
      }
    } else {
      const errors = loginErrors(taiKhoan, password)
      setFieldErrors(errors)
      const firstField = errors.taiKhoan ? 'taiKhoan' : errors.password ? 'password' : null
      if (firstField) {
        event.currentTarget.querySelector<HTMLInputElement>('input[name="' + firstField + '"]')?.focus()
        return
      }
    }
    if (!register && !event.currentTarget.reportValidity()) return
    setPending(true)
    try {
      if (register) {
        await auth.register(registrationInput)
        navigate('/login', { replace: true, state: { registered: true } })
      } else {
        const user = await auth.login(taiKhoan, password)
        navigate(roleHome(user.role), { replace: true })
      }
    } catch (error) {
      if (!register && error instanceof ApiError) {
        const errors = serverLoginErrors(error.errors)
        if (errors.taiKhoan || errors.password) { setFieldErrors(errors); return }
      }
      setError(error instanceof Error ? error.message : 'Không thực hiện được yêu cầu. Vui lòng thử lại.')
    } finally { setPending(false) }
  }
  if (auth.status === 'authenticated' && auth.user) return <Navigate to={roleHome(auth.user.role)} replace />
  return <div className={register ? 'auth-page' : 'auth-page auth-login-page'}>
    <main className="auth-main">
      <div className={'auth-form-container' + (register ? ' auth-register-container' : '')}>
        <Link to="/" className="brand"><Brand variant="auth" /></Link>
        <h1 id="auth-page-title">{register ? 'Đăng ký' : 'Đăng nhập'}</h1>
        {auth.status === 'loading' && <p role="status">Đang kiểm tra phiên đăng nhập…</p>}
        {!register && notice && <p className="auth-notice" role="status">{notice}</p>}
        <form className="session-form" aria-labelledby="auth-page-title" onSubmit={submit} noValidate aria-busy={pending}>
          <fieldset className="form-fields" disabled={pending || auth.status === 'loading'}>
            {register ? <>
              <div className="form-grid">
                <label>Họ và tên<input name="fullName" autoComplete="name" maxLength={200} required {...registrationFieldProps('fullName')} value={fullName} onChange={(event) => { setFullName(event.target.value); setError('') }} />{registrationFieldError('fullName')}</label>
                <label>Email<input name="email" type="email" autoComplete="email" placeholder="MSSV@caothang.edu.vn" maxLength={320} required {...registrationFieldProps('email')} value={email} onChange={(event) => { setEmail(event.target.value); setError('') }} />{registrationFieldError('email')}</label>
              </div>
              <div className="form-grid">
                <label>MSSV<input name="studentCode" type="text" inputMode="numeric" pattern="[0-9]*" maxLength={50} required {...registrationFieldProps('studentCode')} value={studentCode} onChange={(event) => { setStudentCode(event.target.value); setError('') }} />{registrationFieldError('studentCode')}</label>
                <label>Lớp<input name="className" maxLength={200} required {...registrationFieldProps('className')} value={className} onChange={(event) => { setClassName(event.target.value); setError('') }} />{registrationFieldError('className')}</label>
              </div>
              <div className="form-grid">
                <label>Trường<input name="schoolName" autoComplete="organization" maxLength={200} required {...registrationFieldProps('schoolName')} value={schoolName} onChange={(event) => { setSchoolName(event.target.value); setError('') }} />{registrationFieldError('schoolName')}</label>
                <label>Ngành học<input name="major" maxLength={200} required {...registrationFieldProps('major')} value={major} onChange={(event) => { setMajor(event.target.value); setError('') }} />{registrationFieldError('major')}</label>
              </div>
            </> : <label>
              Email hoặc mã sinh viên
              <input
                name="taiKhoan"
                type="text"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                maxLength={320}
                required
                aria-invalid={!!fieldErrors.taiKhoan}
                aria-describedby={fieldErrors.taiKhoan ? 'login-account-error' : undefined}
                value={taiKhoan}
                onBlur={() => setFieldErrors((previous) => ({
                  ...previous,
                  taiKhoan: loginErrors(taiKhoan, password).taiKhoan,
                }))}
                onChange={(event) => {
                  setTaiKhoan(event.target.value)
                  setError('')
                  setFieldErrors((previous) => ({ ...previous, taiKhoan: undefined }))
                }}
              />
              {fieldErrors.taiKhoan && <span id="login-account-error" className="auth-field-error" role="alert">
                {fieldErrors.taiKhoan}
              </span>}
            </label>}
            <div className={register ? 'form-grid' : undefined}>
<<<<<<< HEAD
              <label>Mật khẩu<PasswordInput name="password" autoComplete={register ? 'new-password' : 'current-password'} minLength={PASSWORD_MIN_LENGTH} maxLength={PASSWORD_MAX_LENGTH} required aria-invalid={!register && !!fieldErrors.password} aria-describedby={!register && fieldErrors.password ? 'login-password-error' : undefined} value={password} onBlur={() => { if (!register) setFieldErrors((previous) => ({ ...previous, password: loginErrors(taiKhoan, password).password })) }} onChange={(event) => { setPassword(event.target.value); setError(''); setFieldErrors((previous) => ({ ...previous, password: undefined })) }} />{!register && fieldErrors.password && <span id="login-password-error" className="auth-field-error" role="alert">{fieldErrors.password}</span>}</label>
              {register && <label>Nhập lại mật khẩu<PasswordInput name="confirmPassword" passwordLabel="mật khẩu xác nhận" autoComplete="new-password" minLength={PASSWORD_MIN_LENGTH} maxLength={PASSWORD_MAX_LENGTH} required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} /></label>}
=======
              <label>Mật khẩu<PasswordInput name="password" autoComplete={register ? 'new-password' : 'current-password'} minLength={register ? PASSWORD_MIN_LENGTH : undefined} maxLength={PASSWORD_MAX_LENGTH} placeholder={register ? '' : 'Nhập mật khẩu'} required {...(register ? registrationFieldProps('password') : { 'aria-invalid': !!fieldErrors.password, 'aria-describedby': fieldErrors.password ? 'login-password-error' : undefined })} value={password} onBlur={() => { if (!register) setFieldErrors((previous) => ({ ...previous, password: loginErrors(taiKhoan, password).password })) }} onChange={(event) => { setPassword(event.target.value); setError(''); setFieldErrors((previous) => ({ ...previous, password: undefined })) }} />{register ? registrationFieldError('password') : fieldErrors.password && <span id="login-password-error" className="auth-field-error" role="alert">{fieldErrors.password}</span>}</label>
              {register && <label>Nhập lại mật khẩu<PasswordInput name="confirmPassword" passwordLabel="mật khẩu xác nhận" autoComplete="new-password" maxLength={PASSWORD_MAX_LENGTH} required {...registrationFieldProps('confirmPassword')} value={confirmPassword} onChange={(event) => { setConfirmPassword(event.target.value); setError('') }} />{registrationFieldError('confirmPassword')}</label>}
>>>>>>> origin/main
            </div>
            {registrationIncomplete && <p id="registration-required-error" className="auth-error" role="alert">Vui lòng nhập đầy đủ thông tin</p>}
            {error && <p className="auth-error" role="alert">{error}</p>}
            <button type="submit" className="button button-primary auth-submit">{pending ? (register ? 'Đang xử lý…' : 'Đang đăng nhập…') : (register ? 'Đăng ký' : 'Đăng nhập')}</button>
          </fieldset>
        </form>
        <p className="auth-switch">{register ? 'Đã có tài khoản?' : 'Chưa có tài khoản?'} <Link to={register ? '/login' : '/register'}>{register ? 'Đăng nhập' : 'Đăng ký'}</Link></p>
      </div>
    </main>
  </div>
}
