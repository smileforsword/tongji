import Swal from 'sweetalert2'

const toast = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 2200,
  timerProgressBar: true,
  background: 'rgba(15, 23, 42, 0.95)',
  color: '#e5e7eb'
})

export const notifySuccess = (title) =>
  toast.fire({ icon: 'success', title })

export const notifyInfo = (title) =>
  toast.fire({ icon: 'info', title })

export const notifyError = (title) =>
  toast.fire({ icon: 'error', title, timer: 3200 })

export const confirmAction = async ({
  title,
  text,
  confirmText = '确认',
  cancelText = '取消'
}) => {
  const result = await Swal.fire({
    title,
    text,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: cancelText,
    confirmButtonColor: '#38bdf8',
    cancelButtonColor: '#334155',
    background: 'rgba(15, 23, 42, 0.98)',
    color: '#e5e7eb'
  })

  return result.isConfirmed
}

export const promptPassword = async ({
  title,
  text = '请输入新密码（至少6位）',
  confirmText = '保存'
}) => {
  const result = await Swal.fire({
    title,
    text,
    input: 'password',
    inputPlaceholder: '新密码',
    inputAttributes: {
      maxlength: 64,
      autocapitalize: 'off',
      autocorrect: 'off'
    },
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: '取消',
    confirmButtonColor: '#38bdf8',
    cancelButtonColor: '#334155',
    background: 'rgba(15, 23, 42, 0.98)',
    color: '#e5e7eb',
    preConfirm: (value) => {
      if (!value || value.length < 6) {
        Swal.showValidationMessage('密码长度至少6位')
        return false
      }
      return value
    }
  })

  return result.isConfirmed ? result.value : null
}
