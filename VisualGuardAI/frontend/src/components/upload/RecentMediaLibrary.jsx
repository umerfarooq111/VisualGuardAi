import React, { useState } from 'react';
import { SAMPLE_PRESET_MEDIA } from '../../data/mockData';
import { useWorkflow } from '../../context/WorkflowContext';
import { formatBytes } from '../../utils/formatters';
import { 
  Film, 
  Image as ImageIcon,
  RotateCw, 
  HardDrive, 
  Database,
  ArrowRight
} from 'lucide-react';

export default function RecentMediaLibrary() {
  const { loadPresetMedia, activeMedia } = useWorkflow();
  const [items, setItems] = useState(SAMPLE_PRESET_MEDIA);
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setItems(SAMPLE_PRESET_MEDIA);
      setRefreshing(false);
    }, 300);
  };

  return (
    <div className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
            <Database className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Demonstration Media Repository</h3>
            <p className="text-xs text-slate-500">Stored evaluation assets available for rapid testing</p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
            {items.length} items
          </span>
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="text-xs text-slate-500 hover:text-blue-600 p-1.5 rounded-lg hover:bg-slate-50 transition-colors inline-flex items-center gap-1 cursor-pointer"
            title="Refresh repository"
          >
            <RotateCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span className="text-xs">Refresh</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {items.map((item) => {
          const isSelected = activeMedia?.media_id === item.media_id;
          const isVideo = item.mediaType === 'video';

          return (
            <div
              key={item.media_id}
              onClick={() => loadPresetMedia(item.media_id)}
              className={`p-4 rounded-xl border transition-all duration-150 cursor-pointer flex flex-col justify-between space-y-3 group ${
                isSelected
                  ? 'border-blue-600 bg-blue-50/40 ring-2 ring-blue-500/20 shadow-xs'
                  : 'border-slate-200/80 hover:border-blue-300 bg-slate-50/40 hover:bg-white shadow-2xs hover:shadow-xs'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center space-x-2.5 truncate">
                  <div className={`p-2 rounded-lg shrink-0 ${isVideo ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                    {isVideo ? <Film className="w-4 h-4" /> : <ImageIcon className="w-4 h-4" />}
                  </div>
                  <div className="truncate">
                    <p className="text-xs font-bold text-slate-900 group-hover:text-blue-600 truncate" title={item.file_name}>
                      {item.file_name}
                    </p>
                    <p className="text-[10px] text-slate-400 font-mono">
                      ID: #{item.media_id}
                    </p>
                  </div>
                </div>

                <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded uppercase bg-white border border-slate-200 text-slate-600">
                  {isVideo ? 'Video' : 'Image'}
                </span>
              </div>

              {/* Technical Metadata Snippet */}
              <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100/80">
                <span className="flex items-center gap-1 font-mono text-[10px]">
                  <HardDrive className="w-3 h-3 text-slate-400" />
                  {formatBytes(item.metadata.file_size)}
                </span>

                <span className="text-blue-600 font-bold flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                  <span>Load</span>
                  <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
