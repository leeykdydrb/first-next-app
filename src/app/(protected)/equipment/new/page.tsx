"use client";

import { useState } from "react";
import { useEquipmentCreate } from "@/hooks/equipment/useEquipmentQuery";
import { ApiError } from "@/lib/api/ApiError";

export default function EquipmentCreateForm() {
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [message, setMessage] = useState("");

  const { mutate, isPending, error } = useEquipmentCreate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    mutate(
      { name, location, isActive },
      {
        onSuccess: (data) => {
          setMessage(`✅ 설비 등록 완료: ${data.name}`);
        },
        // onError: (err) => {
        //   setMessage(`❌ 등록 실패: ${err.message}`);
        // },
      }
    );
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>설비 등록</h2>
      <input
        type="text"
        placeholder="설비 이름"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <input
        type="text"
        placeholder="설비 위치"
        value={location}
        onChange={(e) => setLocation(e.target.value)}
      />
      <label>
        <input
          type="checkbox"
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
        />
        가동 중
      </label>
      <button type="submit" disabled={isPending}>
        등록
      </button>
      {message && <p>{message}</p>}
      {error instanceof ApiError && error.status !== 401 && <p style={{ color: "red" }}>{error.message}</p>}
    </form>
  );
}
