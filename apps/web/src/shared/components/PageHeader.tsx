import type { ReactNode } from 'react';
import { Button, Input } from 'antd';
import { PlusOutlined, SearchOutlined } from '@ant-design/icons';

// Adapted from skeleton-microservice/frontend/react/src/shared/components/PageHeader.tsx.
interface Props {
  title: string;
  description?: string;
  searchValue?: string;
  searchPlaceholder?: string;
  onSearch?: (value: string) => void;
  onCreate?: () => void;
  createLabel?: string;
  extra?: ReactNode;
}

export default function PageHeader({ title, description, searchValue, searchPlaceholder = 'Cari…', onSearch, onCreate, createLabel = 'Tambah', extra }: Props) {
  return <header className="page-toolbar">
    <div><h1>{title}</h1>{description && <p>{description}</p>}</div>
    {(onSearch || onCreate || extra) && <div className="toolbar-controls">
      {onSearch && <Input prefix={<SearchOutlined />} placeholder={searchPlaceholder} aria-label={searchPlaceholder} value={searchValue} onChange={(event) => onSearch(event.target.value)} allowClear />}
      {onCreate && <Button type="primary" icon={<PlusOutlined />} onClick={onCreate}>{createLabel}</Button>}
      {extra}
    </div>}
  </header>;
}
