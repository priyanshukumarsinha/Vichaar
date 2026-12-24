const ErrorText = ({ children, className = "" }: { children: string; className?: string }) =>
  children ? (
    <p role="alert" className={`text-red-600 text-sm font-medium ${className}`}>
      {children}
    </p>
  ) : null;

export default ErrorText;
