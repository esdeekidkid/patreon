import { Recipe } from "@shared/schema";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Cpu } from "lucide-react";

interface PatchListProps {
  recipes: Recipe[];
  selectedIds: number[];
  onToggle: (id: number) => void;
}

export function PatchList({ recipes, selectedIds, onToggle }: PatchListProps) {
  if (recipes.length === 0) {
    return (
      <div className="text-center p-8 text-muted-foreground border border-dashed border-primary/20 bg-primary/5">
        No patches available in the database.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {recipes.map((recipe) => {
        const isSelected = selectedIds.includes(recipe.id);
        
        return (
          <div 
            key={recipe.id}
            className={`
              relative group flex items-start gap-3 p-4 border transition-all duration-200
              ${isSelected 
                ? "border-primary bg-primary/10 shadow-[0_0_15px_rgba(0,255,65,0.15)]" 
                : "border-primary/20 bg-black/40 hover:border-primary/50"}
            `}
            onClick={() => onToggle(recipe.id)}
          >
            <Checkbox 
              checked={isSelected}
              onCheckedChange={() => onToggle(recipe.id)}
              className="mt-1 border-primary/50 data-[state=checked]:bg-primary data-[state=checked]:text-black"
            />
            
            <div className="flex-1 cursor-pointer">
              <div className="flex items-center gap-2 mb-1">
                <Cpu className={`w-4 h-4 ${isSelected ? "text-primary" : "text-muted-foreground"}`} />
                <h4 className={`font-display font-bold text-lg uppercase ${isSelected ? "text-primary" : "text-gray-400"}`}>
                  {recipe.name}
                </h4>
              </div>
              
              <p className="text-sm text-gray-400 mb-2 font-mono leading-relaxed">
                {recipe.description}
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs font-mono opacity-70">
                {recipe.offsetHex && (
                  <div className="flex gap-2">
                    <span className="text-primary/70">OFFSET:</span>
                    <span className="text-gray-300">{recipe.offsetHex}</span>
                  </div>
                )}
                {recipe.signatureHex && (
                  <div className="flex gap-2">
                    <span className="text-primary/70">SIG:</span>
                    <span className="text-gray-300 truncate" title={recipe.signatureHex}>
                      {recipe.signatureHex.substring(0, 16)}...
                    </span>
                  </div>
                )}
                <div className="flex gap-2">
                  <span className="text-primary/70">REPLACE:</span>
                  <span className="text-gray-300 truncate" title={recipe.replacementHex}>
                    {recipe.replacementHex.substring(0, 16)}...
                  </span>
                </div>
              </div>
            </div>
            
            {/* Decoration line */}
            <div className={`absolute left-0 top-0 bottom-0 w-1 transition-colors ${isSelected ? "bg-primary" : "bg-transparent"}`} />
          </div>
        );
      })}
    </div>
  );
}
