import React from 'react';
import { useWorkflow } from '../../context/WorkflowContext';
import { SELECTION_MODES, TARGET_CATEGORIES } from '../../utils/constants';
import { 
  User, 
  Car, 
  Check, 
  Layers,
  Shield,
  Eye
} from 'lucide-react';

export default function EntityList() {
  const {
    detectedEntities,
    selectedEntityIds,
    toggleEntitySelection,
    selectAllEntities,
    selectionMode,
    targetCategory,
    getConcealedEntities,
    isEntityConcealed,
    scanResolution,
    isDeepScanning,
    deepScanCompleted,
  } = useWorkflow();

  // Filter entities according to active targetCategory chosen in Step 2
  const inScopeEntities = detectedEntities.filter((entity) => {
    if (targetCategory === TARGET_CATEGORIES.FACES) return entity.entity_type === 'face';
    if (targetCategory === TARGET_CATEGORIES.NUMBER_PLATES) return entity.entity_type === 'license_plate';
    return true;
  });



  const concealedEntities = getConcealedEntities();

  const handleSelectAllInScope = (select = true) => {
    if (select) {
      selectAllEntities(true);
    } else {
      selectAllEntities(false);
    }
  };

  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-2 sm:p-2.5 space-y-1.5">
      {/* Header with Title and bulk actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-1 border-b border-slate-200/60 gap-1">
        <div className="flex items-center space-x-1.5">
          <Layers className="w-3 h-3 text-blue-600" />
          <h3 className="text-xs font-bold text-slate-900">Detected Entities List</h3>
          <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-full bg-slate-200/70 text-slate-600 border border-slate-300/60">
            {inScopeEntities.length} identified
          </span>
          <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
            {targetCategory === TARGET_CATEGORIES.FACES ? 'Faces Only' : targetCategory === TARGET_CATEGORIES.NUMBER_PLATES ? 'Plates Only' : 'Faces & Plates'}
          </span>
          {deepScanCompleted && !isDeepScanning && (
            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-300">
              960px Enhanced
            </span>
          )}
        </div>

        {inScopeEntities.length > 0 && (
          <div className="flex items-center space-x-2 text-[10.5px]">
            <button
              type="button"
              onClick={() => handleSelectAllInScope(true)}
              className="text-blue-600 hover:text-blue-800 font-semibold px-1 py-0.5 rounded hover:bg-blue-50 transition-colors cursor-pointer"
            >
              Select All
            </button>
            <span className="text-slate-300">•</span>
            <button
              type="button"
              onClick={() => handleSelectAllInScope(false)}
              className="text-slate-500 hover:text-slate-700 font-medium px-1 py-0.5 rounded hover:bg-slate-100 transition-colors cursor-pointer"
            >
              Clear
            </button>
          </div>
        )}
      </div>

      {/* List items */}
      {inScopeEntities.length === 0 ? (
        <div className="py-2 text-center text-xs text-slate-400">
          <p>No detection results returned for this target category.</p>
        </div>
      ) : (
        <div className="space-y-1 max-h-16 sm:max-h-20 overflow-y-auto pr-1">
          {inScopeEntities.map((entity) => {
            const isSelected = selectedEntityIds.includes(entity.entity_id);
            const willConceal = isEntityConcealed(entity.entity_id);
            const isFace = entity.entity_type === 'face';

            return (
              <div
                key={entity.entity_id}
                onClick={() => toggleEntitySelection(entity.entity_id)}
                className={`p-1 px-2 rounded-lg border transition-all cursor-pointer flex items-center justify-between select-none ${
                  willConceal
                    ? 'border-blue-300 bg-blue-50/50 ring-1 ring-blue-500/20'
                    : 'border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 opacity-80'
                }`}
              >
                <div className="flex items-center space-x-3 truncate">
                  <div
                    className={`w-5 h-5 rounded flex items-center justify-center border transition-colors shrink-0 ${
                      willConceal
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {willConceal && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>

                  <div className="flex items-center space-x-2.5 truncate">
                    <div
                      className={`p-1.5 rounded-lg shrink-0 ${
                        isFace ? 'bg-blue-50 text-blue-600' : 'bg-indigo-50 text-indigo-600'
                      }`}
                    >
                      {isFace ? <User className="w-3.5 h-3.5" /> : <Car className="w-3.5 h-3.5" />}
                    </div>
                    <div className="truncate">
                      <div className="flex items-center gap-1.5 truncate">
                        <p className="text-xs font-semibold text-slate-900 truncate">
                          {entity.label || (isFace ? 'Human Face' : 'Number Plate')}
                        </p>
                        {entity.isHighPrecision && (
                          <span className="text-[8.5px] font-bold font-mono text-amber-800 bg-amber-100 border border-amber-300 px-1.5 py-0.2 rounded-full shrink-0">
                            960px
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-400 font-mono">
                        Entity ID: #{entity.entity_id} {entity.tracking_id ? `• Track: ${entity.tracking_id}` : ''}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-3 shrink-0 ml-2">
                  <span className="text-[10px] font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                    Confidence: {(entity.confidence * 100).toFixed(1)}%
                  </span>

                  {willConceal ? (
                    <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Shield className="w-3 h-3 text-emerald-600" />
                      <span>Protected</span>
                    </span>
                  ) : (
                    <span className="text-[11px] font-medium text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Eye className="w-3 h-3 text-slate-400" />
                      <span>Exempt</span>
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Summary line */}
      <div className="pt-2 text-xs text-slate-500">
        Concealing <strong className="text-blue-600 font-bold">{concealedEntities.length}</strong> of {inScopeEntities.length} in-scope targets with <strong className="text-slate-800 uppercase font-semibold">{selectionMode.replace(/_/g, ' ')}</strong> mode.
      </div>
    </div>
  );
}
