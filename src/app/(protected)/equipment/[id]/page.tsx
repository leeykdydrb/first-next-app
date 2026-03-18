import { prisma } from '@/lib/prisma';

export default async function EquipmentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  console.log("EquipmentDetailPage");

  const { id } = await params;
  const idNum = Number(id);

  if (isNaN(idNum)) {
    return <div>잘못된 설비 ID입니다.</div>;
  }

  const equipment = await prisma.equipment.findUnique({
    where: { id: idNum },
  })

  if (!equipment) {
    return <div>설비를 찾을 수 없습니다.</div>;
  }

  return (
    <main style={{ padding: "2rem" }}>
      <h1>설비 상세페이지</h1>
      <div>
        <p>설비 ID: {equipment.id}</p>
        <p>설비 이름: {equipment.name}</p>
        <p>설비 위치: {equipment.location}</p>
      </div>
    </main>
  );
}
