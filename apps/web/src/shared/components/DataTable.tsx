import { Table } from 'antd';
import type { TableProps } from 'antd';

// Adapted from the skeleton DataTable for this app's client-side lists.
export default function DataTable<T extends object>(props: TableProps<T>) {
  return <div className="table-panel">
    <Table<T> size="middle" pagination={{ pageSize: 10, showSizeChanger: true, pageSizeOptions: [10, 20, 50] }} scroll={{ x: 720 }} {...props} />
  </div>;
}
