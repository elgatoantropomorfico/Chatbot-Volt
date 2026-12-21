'use client';

import type { ProductDef } from './products';
import { RecreatorPage } from './product-pages/RecreatorPage';
import { CardsPage } from './product-pages/CardsPage';
import { VeteriaPage } from './product-pages/VeteriaPage';
import { PresupuestosPage } from './product-pages/PresupuestosPage';
import { MenuPage } from './product-pages/MenuPage';
import { VoltaiagentsPage } from './product-pages/VoltaiagentsPage';
import { NeuralFitPage } from './product-pages/NeuralFitPage';

export function ProductPageLayout({ product }: { product: ProductDef }) {
  switch (product.id) {
    case 'recreator':
      return <RecreatorPage product={product} />;
    case 'cards':
      return <CardsPage product={product} />;
    case 'veteria-pro':
      return <VeteriaPage product={product} />;
    case 'presupuestos':
      return <PresupuestosPage product={product} />;
    case 'menu':
      return <MenuPage product={product} />;
    case 'voltaiagents':
      return <VoltaiagentsPage product={product} />;
    case 'neuralfit':
      return <NeuralFitPage product={product} />;
    default:
      return null;
  }
}
