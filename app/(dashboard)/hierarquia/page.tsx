'use client';

import { useAppContext } from "@/contexts/AppContext";
import { Network, Star, FolderTree } from "lucide-react";

export default function HierarquiaPage() {
  const { descendencias, lideres, users, celulas } = useAppContext();

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto space-y-6">
      
      <div className="mb-6 md:mb-8">
        <h1 className="font-headline text-2xl font-bold text-on-surface flex items-center justify-center md:justify-start gap-2">
          <FolderTree className="w-6 h-6 text-primary" />
          Árvore Hierárquica
        </h1>
        <p className="text-sm text-on-surface-variant mt-1 text-center md:text-left">Estrutura organizacional completa do modelo G12.</p>
      </div>

      <div className="bg-surface border border-white/5 rounded-2xl p-4 md:p-10 relative overflow-hidden overflow-x-auto hide-scrollbar touch-pan-x">
         <div className="relative z-10 flex flex-col items-center min-w-max pb-8 md:pb-0">
            
            <div className="w-14 h-14 md:w-16 md:h-16 rounded-full border-2 border-primary bg-surface-container flex items-center justify-center relative shadow-[0_0_20px_rgba(212,175,55,0.2)]">
               <Star className="text-primary w-5 h-5 md:w-6 md:h-6 fill-primary" />
               <div className="absolute -bottom-2 md:-bottom-2.5 border border-white/10 bg-surface px-1.5 md:px-2 py-0.5 rounded-md font-mono text-[8px] md:text-[9px] uppercase tracking-widest text-primary font-bold whitespace-nowrap">
                  PASTOR
               </div>
            </div>
            
            <div className="w-px h-6 md:h-8 bg-primary/20 my-2"></div>

            <div className="flex gap-6 md:gap-10 justify-center w-full">
               {descendencias.map(desc => {
                  const principalLeaderConfig = lideres.find(l => l.id === desc.principalLeaderId);
                  const principalLeaderUser = principalLeaderConfig ? users.find(u => u.id === principalLeaderConfig.userId) : null;
                  const subLideres = lideres.filter(l => l.superiorLeaderId === desc.principalLeaderId);

                  return (
                     <div key={desc.id} className="flex flex-col items-center relative">
                        <div className="w-full h-px bg-primary/20 absolute top-0"></div>
                        <div className="w-px h-6 md:h-8 bg-primary/20"></div>

                        <div className="p-3 md:p-4 bg-surface-container-high border border-white/10 rounded-xl w-48 md:w-64 shadow-lg text-center relative border-t-2 border-t-primary">
                           <span className="text-[9px] md:text-[10px] text-on-surface-variant font-mono uppercase tracking-widest block mb-1">Descendência</span>
                           <h3 className="font-headline font-bold text-base md:text-lg">{desc.name}</h3>
                           
                           {principalLeaderUser && (
                              <p className="text-xs md:text-sm text-on-surface-variant mt-2 border-t border-white/5 pt-2 flex items-center justify-center gap-1.5">
                                 <Network className="w-3 h-3 md:w-4 md:h-4 text-primary" />
                                 <b className="text-on-surface truncate">{principalLeaderUser.name}</b>
                              </p>
                           )}
                        </div>

                        {subLideres.length > 0 && (
                          <div className="flex flex-col items-center mt-2 w-full">
                            <div className="w-px h-6 md:h-8 bg-primary/20"></div>
                            
                            <div className="relative">
                               <div className="w-full h-px bg-primary/20 absolute top-0 flex justify-between">
                               </div>
                               <div className="flex gap-3 md:gap-4 pt-3 md:pt-4">
                                  {subLideres.map(sub => {
                                     const subUser = users.find(u => u.id === sub.userId);
                                     const cells = celulas.filter(c => c.leaderId === sub.id);

                                     return (
                                       <div key={sub.id} className="flex flex-col items-center relative gap-[1px]">
                                          <div className="w-px h-3 md:h-4 bg-primary/20 absolute top-0"></div>
                                          <div className="mt-3 md:mt-4 p-2 md:p-3 bg-surface-container border border-white/5 rounded-lg w-32 md:w-48 text-center text-xs md:text-sm relative z-10 border-t border-t-secondary scale-x-100 min-h-[60px] flex flex-col justify-center">
                                             <p className="font-bold truncate">{subUser?.name}</p>
                                             <p className="text-[9px] md:text-[10px] text-on-surface-variant mt-0.5 md:mt-1">{cells.length} Célula{cells.length !== 1 ? 's' : ''}</p>
                                          </div>
                                       </div>
                                     );
                                  })}
                               </div>
                            </div>
                          </div>
                        )}
                     </div>
                  );
               })}
            </div>
         </div>
      </div>

    </div>
  );
}
