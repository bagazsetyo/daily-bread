import { useState } from 'react';
import { PictureOutlined } from '@ant-design/icons';

interface Props { imageUrl?: string | null; name: string; className?: string }

function Photo({ imageUrl, name, className = '' }: Props) {
  const [failed, setFailed] = useState(false);
  if (failed || !imageUrl) return <span className={`product-photo product-photo-empty ${className}`} role="img" aria-label={`Foto ${name || 'produk'} belum tersedia`}><PictureOutlined /></span>;
  return <img className={`product-photo ${className}`} src={imageUrl} alt={name} loading="lazy" onError={() => setFailed(true)} />;
}

export default function ProductImage(props: Props) {
  return <Photo key={props.imageUrl} {...props} />;
}
