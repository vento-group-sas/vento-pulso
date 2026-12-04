import type {ReactNode} from "react";

// The preview is a sibling of the form: its controls never submit or reset it.
export function LivePreviewLayout({children,preview}:{children:ReactNode;preview:ReactNode}){
 return <div className="admin-live-layout">
  <div id="product-edit-fields" className="min-w-0 space-y-3 scroll-mt-4">
   <a href="#product-live-preview" className="vento-button vento-button--outline admin-live-jump">Ver vista previa en vivo</a>
   {children}
  </div>
  <aside id="product-live-preview" aria-label="Vista previa en vivo" className="admin-live-panel min-w-0 space-y-2 scroll-mt-4">
   {preview}
   <a href="#product-edit-fields" className="vento-button vento-button--outline admin-live-jump">Volver al formulario</a>
  </aside>
 </div>;
}
