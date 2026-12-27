import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import auth from '../../services/authService';
import Button from '../../components/Button';
import Input from '../../components/Input';

export default function RecoveryPage() {
  const { token } = useParams();
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault();
    const value = event.currentTarget.elements.valueField.value;
    setBusy(true);
    try {
      const result = token ? await auth.resetPassword(token, value) : await auth.forgotPassword(value);
      setMessage(result.message);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to reset password.');
    } finally {
      setBusy(false);
    }
  }
  return <form className="space-y-5" onSubmit={submit}>
    <h1 className="text-2xl font-bold">Reset your password</h1>
    <Input name="valueField" type={token ? 'password' : 'email'} minLength={token ? 8 : 1}
      label={token ? 'New password (8+ characters)' : 'Your registered email'} required />
    <Button loading={busy} type="submit">{token ? 'Save password' : 'Send reset link'}</Button>
    <p role="status">{message}</p>
    <Link to="/login" className="underline">Back to sign in</Link>
  </form>;
}
