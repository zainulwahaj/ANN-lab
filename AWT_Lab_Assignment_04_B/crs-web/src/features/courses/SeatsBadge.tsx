import { Badge } from '@/components/ui/badge';

export default function SeatsBadge({ left }: { left: number }) {
  const variant = left === 0 ? 'destructive' : left <= 5 ? 'secondary' : 'outline';
  return <Badge variant={variant}>{left === 1 ? '1 seat left' : `${left} seats left`}</Badge>;
}
