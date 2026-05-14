export const metadata = {
  title: 'Admin Preview — IPEQ',
};

export default async function AdminPreview() {
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className="max-w-[1440px] mx-auto p-6">
        <h1 className="text-xl font-bold mb-4">Предпросмотр сайта</h1>
        <div className="w-full h-[80vh] border rounded-lg overflow-hidden">
          <iframe src="/ru" title="Site Preview" className="w-full h-full" />
        </div>
      </div>
    </div>
  );
}
