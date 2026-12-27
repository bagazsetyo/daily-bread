import { importRepository } from '../imports/import.repository.js';
import { dashboardRepository } from './dashboard.repository.js';
import type { Overview } from './dashboard.types.js';

export const dashboardService = {
  async getOverview(): Promise<Overview> {
    const [productCount, orderCount, lastImport] = await Promise.all([
      dashboardRepository.countProducts(),
      dashboardRepository.countOrders(),
      importRepository.findLastSuccess(),
    ]);
    return {
      productCount,
      orderCount,
      lastSync: lastImport ? {
        id: lastImport.id,
        sourceFile: lastImport.source_file,
        importedCount: lastImport.imported_count,
        createdAt: lastImport.created_at,
      } : null,
    };
  },
};
