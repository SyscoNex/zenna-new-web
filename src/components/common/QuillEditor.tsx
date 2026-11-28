"use client";

import dynamic from "next/dynamic";
import "react-quill-new/dist/quill.snow.css";

const ReactQuill = dynamic(() => import("react-quill-new"), { ssr: false });
const modules = { toolbar: [[{ header: [2, 3, false] }], ["bold", "italic", "underline"], [{ list: "ordered" }, { list: "bullet" }], ["link"], ["clean"]] };
const formats = ["header", "bold", "italic", "underline", "list", "link"];

export function QuillEditor({ value, onChange, labelId }: { value: string; onChange: (value: string) => void; labelId: string }) {
  return <div className="admin-editor" role="group" aria-labelledby={labelId}>
    <ReactQuill theme="snow" value={value} onChange={onChange} modules={modules} formats={formats} />
  </div>;
}

