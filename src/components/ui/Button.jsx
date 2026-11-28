import './Button.css';

/** 네온 테두리 버튼. href가 있으면 링크로 렌더링 */
export default function Button({ href, children, variant = 'outline', ...rest }) {
  const className = `btn btn--${variant}`;
  const external = href?.startsWith('http');

  if (href) {
    return (
      <a
        href={href}
        className={className}
        {...(external && { target: '_blank', rel: 'noreferrer' })}
        {...rest}
      >
        {children}
      </a>
    );
  }

  return (
    <button type="button" className={className} {...rest}>
      {children}
    </button>
  );
}
