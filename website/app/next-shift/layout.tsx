import Stage from "./Stage";

// The stage lives in the layout, so moving between industries keeps the loaded 3D models.
export default function NextShiftLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Stage />
      {children}
    </>
  );
}
