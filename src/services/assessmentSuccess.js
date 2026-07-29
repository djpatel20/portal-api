import { sendSuccessEmailHr } from '../utils/mailer'

export const sendSuccessEmail = async (req, res) => {
  const { email } = req.body

  try {
    await sendSuccessEmailHr(email)
    res.status(200).json({ message: 'Email sent successfully to HR' })
  } catch (error) {
    res.status(500).json({ error: 'Failed to send email to HR' })
  }
}
