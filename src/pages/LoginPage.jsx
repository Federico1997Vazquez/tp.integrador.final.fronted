import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function LoginPage() {
  const { login, register, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const redirectTo = location.state?.from?.pathname || '/courts';

  if (isAuthenticated) {
    navigate(redirectTo, { replace: true });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setNotice('');
    setSubmitting(true);

    try {
      if (isRegisterMode) {
        const res = await register({ name, email, password });
        setNotice(
          res?.message ||
            'Registro enviado. Revisá tu correo o verificá la cuenta antes de iniciar sesión.'
        );
        setIsRegisterMode(false);
        setPassword('');
      } else {
        await login({ email, password });
        navigate(redirectTo, { replace: true });
      }
    } catch (err) {
      setError(err.message || 'No se pudo completar la operación');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section>
      <h2>{isRegisterMode ? 'Crear cuenta' : 'Iniciar sesión'}</h2>

      {error && <p role="alert">{error}</p>}
      {notice && <p>{notice}</p>}

      <form onSubmit={handleSubmit}>
        {isRegisterMode && (
          <div>
            <label htmlFor="name">Nombre</label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
        )}

        <div>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="password">Contraseña</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <button type="submit" disabled={submitting}>
          {submitting
            ? 'Procesando...'
            : isRegisterMode
              ? 'Registrarse'
              : 'Ingresar'}
        </button>
      </form>

      <button
        type="button"
        onClick={() => {
          setIsRegisterMode((prev) => !prev);
          setError('');
          setNotice('');
        }}
      >
        {isRegisterMode
          ? '¿Ya tenés cuenta? Iniciá sesión'
          : '¿No tenés cuenta? Registrate'}
      </button>
    </section>
  );
}