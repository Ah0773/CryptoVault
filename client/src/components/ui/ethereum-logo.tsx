interface EthereumLogoProps {
  className?: string;
  size?: number;
}

export function EthereumLogo({ className = "", size = 16 }: EthereumLogoProps) {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 256 417" 
      xmlns="http://www.w3.org/2000/svg" 
      preserveAspectRatio="xMidYMid" 
      className={className}
    >
      <path fill="#F3F4F6" d="M127.9611 0 125.1661 9.5 125.1661 285.168 127.9611 287.958 255.9231 212.32 127.9611 0Z"/>
      <path fill="#F3F4F6" d="M127.962 0 0 212.32 127.962 287.959 127.962 154.158 127.962 0Z"/>
      <path fill="#F3F4F6" d="M127.9609 312.1866 126.3859 314.1066 126.3859 412.3056 127.9609 416.9066 255.9999 236.5866 127.9609 312.1866Z"/>
      <path fill="#F3F4F6" d="M127.962 416.9052 127.962 312.1852 0 236.5852 127.962 416.9052Z"/>
      <path fill="#F3F4F6" d="M127.9609 287.9577 255.9209 212.3207 127.9609 154.1587 127.9609 287.9577Z"/>
      <path fill="#F3F4F6" d="M0.0009 212.3208 127.9609 287.9578 127.9609 154.1588 0.0009 212.3208Z"/>
    </svg>
  );
}

export default EthereumLogo;
