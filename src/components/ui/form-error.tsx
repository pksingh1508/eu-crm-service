const FormError = ({ message }: { message?: string }) =>
  message ? (
    <p
      role="alert"
      className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive motion-safe:animate-fade-in"
    >
      {message}
    </p>
  ) : null

export default FormError
