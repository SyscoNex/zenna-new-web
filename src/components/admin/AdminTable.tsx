import Link from "next/link";

type Column<T> = { heading: string; render: (row: T) => React.ReactNode };

export default function AdminTable<T extends { id: string }>({ rows, columns, empty }: { rows: T[]; columns: Column<T>[]; empty: string }) {
  if (!rows.length) return <p className="description">{empty}</p>;
  return <div className="admin-table-wrap" tabIndex={0} role="region" aria-label="Content table">
    <table className="admin-table">
      <thead><tr>{columns.map(({ heading }) => <th key={heading} scope="col">{heading}</th>)}</tr></thead>
      <tbody>{rows.map((row) => <tr key={row.id}>{columns.map(({ heading, render }) => <td key={heading}>{render(row)}</td>)}</tr>)}</tbody>
    </table>
  </div>;
}

export function RowActions({ editHref, remove, id }: { editHref: string; remove: (data: FormData) => Promise<void>; id: string }) {
  return <div className="admin-row-actions">
    <Link href={editHref}>Edit</Link>
    <details><summary>Delete</summary><form action={remove}><input type="hidden" name="id" value={id} /><button className="button button-outline">Confirm delete</button></form></details>
  </div>;
}

