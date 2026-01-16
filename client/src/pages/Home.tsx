import { useState, useCallback, useEffect } from "react";
import { useRecipes } from "@/hooks/use-recipes";
import { CyberCard } from "@/components/CyberCard";
import { TerminalLog } from "@/components/TerminalLog";
import { PatchList } from "@/components/PatchList";
import { FileCode, Download, Upload, Zap, Loader2 } from "lucide-react";
import { useDropzone } from "react-dropzone";
import { hexToBytes, findSignature, patchBytes } from "@/lib/hex-utils";
import { Button } from "@/components/ui/button";

interface LogEntry {
  id: string;
  timestamp: string;
  message: string;
  type: "info" | "success" | "warning" | "error";
}

export default function Home() {
  const { data: recipes = [], isLoading: isLoadingRecipes } = useRecipes();
  
  const [file, setFile] = useState<File | null>(null);
  const [fileBuffer, setFileBuffer] = useState<ArrayBuffer | null>(null);
  const [selectedRecipeIds, setSelectedRecipeIds] = useState<number[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Select all recipes by default when they load
  useEffect(() => {
    if (recipes.length > 0 && selectedRecipeIds.length === 0) {
      setSelectedRecipeIds(recipes.filter(r => r.isActive).map(r => r.id));
    }
  }, [recipes]);

  const addLog = useCallback((message: string, type: LogEntry["type"] = "info") => {
    setLogs(prev => [
      ...prev,
      {
        id: crypto.randomUUID(),
        timestamp: new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        message,
        type
      }
    ]);
  }, []);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const droppedFile = acceptedFiles[0];
    if (droppedFile) {
      setFile(droppedFile);
      addLog(`File loaded: ${droppedFile.name} (${(droppedFile.size / 1024 / 1024).toFixed(2)} MB)`, "info");
      
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          setFileBuffer(e.target.result as ArrayBuffer);
          addLog("File buffer read into memory successfully.", "success");
        }
      };
      reader.onerror = () => addLog("Error reading file.", "error");
      reader.readAsArrayBuffer(droppedFile);
    }
  }, [addLog]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop,
    maxFiles: 1,
    accept: { 'application/octet-stream': ['.so', '.bin', '.dll'] } // Broad binary support
  });

  const handleToggleRecipe = (id: number) => {
    setSelectedRecipeIds(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handlePatch = async () => {
    if (!fileBuffer || !file) {
      addLog("No file loaded. Aborting.", "error");
      return;
    }

    setIsProcessing(true);
    addLog("Initializing patching sequence...", "info");
    
    // Artificial delay for effect
    await new Promise(r => setTimeout(r, 600));

    try {
      // Clone buffer to avoid mutating original
      const newBuffer = fileBuffer.slice(0);
      const dataView = new Uint8Array(newBuffer);
      let successCount = 0;
      let failCount = 0;

      const selectedRecipes = recipes.filter(r => selectedRecipeIds.includes(r.id));
      
      if (selectedRecipes.length === 0) {
        addLog("No patches selected. Nothing to do.", "warning");
        setIsProcessing(false);
        return;
      }

      addLog(`Applying ${selectedRecipes.length} patches...`, "info");

      for (const recipe of selectedRecipes) {
        try {
          const replacementBytes = hexToBytes(recipe.replacementHex);
          
          if (recipe.offsetHex) {
            // Offset based patch
            const offset = parseInt(recipe.offsetHex, 16);
            addLog(`[${recipe.name}] Patching at offset 0x${recipe.offsetHex}...`, "info");
            patchBytes(dataView, replacementBytes, offset);
            addLog(`[${recipe.name}] Success.`, "success");
            successCount++;
          } else if (recipe.signatureHex) {
            // Signature based patch
            addLog(`[${recipe.name}] Searching for signature...`, "info");
            const signatureBytes = hexToBytes(recipe.signatureHex);
            const offset = findSignature(dataView, signatureBytes);
            
            if (offset !== -1) {
              addLog(`[${recipe.name}] Signature found at 0x${offset.toString(16).toUpperCase()}. Patching...`, "success");
              patchBytes(dataView, replacementBytes, offset);
              successCount++;
            } else {
              addLog(`[${recipe.name}] Signature NOT FOUND. Skipping.`, "warning");
              failCount++;
            }
          } else {
            addLog(`[${recipe.name}] Invalid recipe: missing offset or signature.`, "error");
            failCount++;
          }
        } catch (err: any) {
          addLog(`[${recipe.name}] Error: ${err.message}`, "error");
          failCount++;
        }
        
        // Tiny delay between patches for UI feedback loop visualization
        await new Promise(r => setTimeout(r, 100));
      }

      addLog(`Patching complete. ${successCount} applied, ${failCount} skipped/failed.`, successCount > 0 ? "success" : "warning");

      if (successCount > 0) {
        // Trigger download
        const blob = new Blob([newBuffer], { type: "application/octet-stream" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `PATCHED_${file.name}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        addLog("Download initiated.", "success");
      }

    } catch (err: any) {
      addLog(`Critical System Error: ${err.message}`, "error");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-8 flex flex-col items-center">
      {/* Background Overlay for Scanlines */}
      <div className="scanline" />

      {/* Header */}
      <header className="w-full max-w-6xl mb-12 flex justify-between items-end border-b border-primary/30 pb-4">
        <div>
          <h1 className="text-4xl md:text-6xl font-display font-black text-primary tracking-tighter text-shadow-neon">
            HEX<span className="text-white">FORGE</span>
          </h1>
          <p className="font-mono text-primary/60 mt-2 tracking-widest text-sm uppercase">
            Binary Patching Utility v1.0.4
          </p>
        </div>
        <div className="hidden md:block text-right font-mono text-xs text-primary/40">
          <p>SYSTEM_STATUS: ONLINE</p>
          <p>MEM_USAGE: OPTIMAL</p>
        </div>
      </header>

      {/* Main Grid */}
      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-6 relative z-10">
        
        {/* Left Column: Input & Controls */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* File Upload Zone */}
          <CyberCard title="Input Binary" className="relative group">
            <div 
              {...getRootProps()} 
              className={`
                border-2 border-dashed h-40 flex flex-col items-center justify-center p-6 text-center cursor-pointer
                transition-all duration-300
                ${isDragActive ? "border-primary bg-primary/10" : "border-primary/30 hover:border-primary hover:bg-primary/5"}
                ${file ? "border-solid border-primary bg-primary/5" : ""}
              `}
            >
              <input {...getInputProps()} />
              {file ? (
                <div className="space-y-2 animate-in fade-in zoom-in duration-300">
                  <FileCode className="w-12 h-12 text-primary mx-auto mb-2" />
                  <p className="font-bold text-lg text-primary">{file.name}</p>
                  <p className="font-mono text-xs text-muted-foreground">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
              ) : (
                <div className="space-y-2 group-hover:scale-105 transition-transform">
                  <Upload className="w-10 h-10 text-primary/50 mx-auto group-hover:text-primary transition-colors" />
                  <p className="font-bold text-primary/80">DROP BINARY FILE</p>
                  <p className="text-xs font-mono text-muted-foreground">
                    Supports .so, .dll, .bin
                  </p>
                </div>
              )}
            </div>
          </CyberCard>

          {/* Recipe List */}
          <CyberCard title="Available Patches" delay={0.1}>
            {isLoadingRecipes ? (
              <div className="flex items-center justify-center h-32 text-primary/50 gap-2">
                <Loader2 className="animate-spin w-5 h-5" />
                <span className="font-mono animate-pulse">Scanning database...</span>
              </div>
            ) : (
              <div className="max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                <PatchList 
                  recipes={recipes} 
                  selectedIds={selectedRecipeIds} 
                  onToggle={handleToggleRecipe}
                />
              </div>
            )}
            
            <div className="mt-6 pt-4 border-t border-primary/20 flex justify-end">
               <Button
                onClick={handlePatch}
                disabled={!file || isProcessing || selectedRecipeIds.length === 0}
                className="
                  bg-primary text-black font-display font-bold text-lg px-8 py-6 rounded-none
                  hover:bg-white hover:text-black hover:shadow-[0_0_20px_rgba(0,255,65,0.6)]
                  disabled:opacity-30 disabled:cursor-not-allowed
                  transition-all duration-200 clip-path-button
                "
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    EXECUTING...
                  </>
                ) : (
                  <>
                    <Zap className="mr-2 h-5 w-5" />
                    PATCH FILE
                  </>
                )}
              </Button>
            </div>
          </CyberCard>

        </div>

        {/* Right Column: Console/Output */}
        <div className="lg:col-span-5 flex flex-col h-full min-h-[500px]">
          <CyberCard title="System Log" className="flex-1 flex flex-col p-0 border-0 overflow-hidden" delay={0.2}>
             <div className="absolute inset-0 p-[1px] bg-gradient-to-b from-primary/50 to-transparent pointer-events-none -z-10" />
             <TerminalLog logs={logs} />
          </CyberCard>

          <div className="mt-6 p-4 border border-primary/20 bg-black/60 backdrop-blur text-xs font-mono text-primary/40">
            <div className="flex justify-between mb-2">
              <span>CPU_THREAD_01</span>
              <span className="text-primary">IDLE</span>
            </div>
            <div className="w-full bg-primary/10 h-1">
              <div className="w-[30%] bg-primary h-full animate-pulse" />
            </div>
            <div className="flex justify-between mt-2 mb-2">
              <span>MEMORY_ALLOC</span>
              <span className="text-primary">STABLE</span>
            </div>
            <div className="w-full bg-primary/10 h-1">
              <div className="w-[12%] bg-primary h-full" />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
