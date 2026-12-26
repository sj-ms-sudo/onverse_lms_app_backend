export function Mascot({ v = 'a', head = false, className = '' }: { v?: 'a' | 'b' | 'c'; head?: boolean; className?: string }) {
  return <img src={`/img/mascot-${v}${head ? '-head' : ''}.png`} alt="" aria-hidden className={`mascot ${className}`} />;
}
