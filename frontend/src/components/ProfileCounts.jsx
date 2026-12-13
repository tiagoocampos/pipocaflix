// Posts, seguidores e seguindo (vem de _count na resposta do perfil)
export function ProfileCounts({ counts }) {
  if (!counts) return null
  const items = [
    ['Posts', counts.posts],
    ['Seguidores', counts.followers],
    ['Seguindo', counts.following],
  ]
  return (
    <dl className="mt-2 flex gap-5 text-sm">
      {items.map(([label, value]) => (
        <div key={label} className="flex items-baseline gap-1">
          <dd className="font-semibold">{value}</dd>
          <dt className="text-muted-foreground">{label}</dt>
        </div>
      ))}
    </dl>
  )
}
