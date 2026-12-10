import type { RegisterInput } from '../types/auth'

export const PASSWORD_MIN_LENGTH = 8
export const PASSWORD_MAX_LENGTH = 20
export const PROFILE_MAX_LENGTH = 200
export const STUDENT_CODE_MAX_LENGTH = 50
export const EMAIL_MAX_LENGTH = 320

export type LoginField = 'taiKhoan' | 'password'
export type LoginErrors = Partial<Record<LoginField, string>>
const loginQuotes = /['"`‘’“”]/u

export function loginErrors(taiKhoan: string, password: string): LoginErrors {
  const errors: LoginErrors = {}
  const account = taiKhoan.trim()
  if (!account) errors.taiKhoan = 'Vui lòng nhập email hoặc MSSV.'
  else if (loginQuotes.test(account)) errors.taiKhoan = 'Tên đăng nhập không được chứa dấu nháy.'
  else if (taiKhoan.length > EMAIL_MAX_LENGTH) errors.taiKhoan = 'Tên đăng nhập không được dài quá 320 ký tự.'
  else if (/\s/u.test(account)) errors.taiKhoan = 'Tên đăng nhập không được chứa khoảng trắng ở giữa.'
  else if (account.includes('@') ? !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(account) : !/^[\p{L}\p{N}_]+$/u.test(account)) errors.taiKhoan = 'Vui lòng nhập email đúng định dạng hoặc MSSV.'
  const passwordError = passwordLengthError(password)
  if (passwordError) errors.password = passwordError
  return errors
}

export function serverLoginErrors(errors: Record<string, string[]>): LoginErrors {
  const fields: LoginErrors = {}
  for (const [name, messages] of Object.entries(errors)) {
    const key = name.split('.').at(-1)?.toLowerCase()
    const message = messages.find((value) => value.trim())
    if (!message) continue
    if (key === 'taikhoan') fields.taiKhoan = message
    if (key === 'matkhau') fields.password = message
  }
  return fields
}

export type RegistrationField = keyof RegisterInput | 'confirmPassword'
export type RegistrationErrors = Partial<Record<RegistrationField, string>>

function validRegistrationEmail(value: string) {
  const [local] = value.split('@')
  return local.length <= 64 && !local.startsWith('.') && !local.endsWith('.') && !local.includes('..')
    && /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(value)
}

export function registrationErrors(input: RegisterInput, confirmPassword: string): RegistrationErrors {
  const errors: RegistrationErrors = {}
  const profileFields = [
    ['fullName', 'họ và tên'], ['studentCode', 'MSSV'], ['className', 'tên lớp'],
    ['schoolName', 'tên trường'], ['major', 'ngành học'],
  ] as const
  for (const [field, label] of profileFields) {
    const maximum = field === 'studentCode' ? STUDENT_CODE_MAX_LENGTH : PROFILE_MAX_LENGTH
    if (!input[field].trim()) errors[field] = `Vui lòng nhập ${label}.`
    else if (input[field].length > maximum) errors[field] = `${label === 'MSSV' ? label : label[0].toUpperCase() + label.slice(1)} không được dài quá ${maximum} ký tự.`
    else {
      const value = input[field].trim().normalize('NFC')
      if (field === 'fullName' && !/^\p{L}[\p{L}\p{M}]*(?:[ '’-]\p{L}[\p{L}\p{M}]*)*$/u.test(value.replace(/ +/g, ' '))) errors[field] = 'Họ tên không được chứa số hoặc ký tự đặc biệt.'
      if (field === 'studentCode' && !/^\d+$/u.test(value)) errors[field] = 'MSSV chỉ được chứa chữ số.'
      if (field === 'className' && (!/\p{L}/u.test(value) || !/^[\p{L}\p{M}\p{N} ._()/-]+$/u.test(value))) errors[field] = 'Tên lớp phải có chữ cái; chỉ được chứa chữ, số, khoảng trắng và các dấu . _ - / ( ).'
      if ((field === 'schoolName' || field === 'major') && (!/\p{L}/u.test(value) || !/^[\p{L}\p{M}\p{N} .,'’&+()/\-:]+$/u.test(value))) errors[field] = `${field === 'schoolName' ? 'Tên trường' : 'Ngành học'} phải có chữ cái và không được chứa ký tự đặc biệt như @, #, <, >.`
    }
  }
  if (!input.email.trim()) errors.email = 'Vui lòng nhập email.'
  else if (input.email.length > EMAIL_MAX_LENGTH) errors.email = `Email không được dài quá ${EMAIL_MAX_LENGTH} ký tự.`
  else if (!validRegistrationEmail(input.email.trim())) errors.email = 'Email chưa đúng định dạng.'
  if (!input.password.trim()) errors.password = 'Vui lòng nhập mật khẩu.'
  else if (input.password.length < PASSWORD_MIN_LENGTH || input.password.length > PASSWORD_MAX_LENGTH) errors.password = `Mật khẩu cần từ ${PASSWORD_MIN_LENGTH} đến ${PASSWORD_MAX_LENGTH} ký tự.`
  if (!confirmPassword.trim()) errors.confirmPassword = 'Vui lòng nhập lại mật khẩu.'
  else if (confirmPassword.length > PASSWORD_MAX_LENGTH) errors.confirmPassword = `Mật khẩu xác nhận không được dài quá ${PASSWORD_MAX_LENGTH} ký tự.`
  else if (input.password.trim() && input.password !== confirmPassword) errors.confirmPassword = 'Mật khẩu xác nhận không khớp.'
  return errors
}

export function registrationError(input: RegisterInput, confirmPassword: string) {
  return Object.values(registrationErrors(input, confirmPassword))[0] ?? ''
}
export function passwordLengthError(password: string) {
  if (!password.trim()) return 'Vui lòng nhập mật khẩu.'
  if (password.length < PASSWORD_MIN_LENGTH || password.length > PASSWORD_MAX_LENGTH) return `Mật khẩu cần từ ${PASSWORD_MIN_LENGTH} đến ${PASSWORD_MAX_LENGTH} ký tự.`
  return ''
}

export function newPasswordError(password: string, confirmPassword: string) {
  const error = passwordLengthError(password)
  if (error) return error
  if (password !== confirmPassword) return 'Mật khẩu xác nhận không khớp.'
  return ''
}

