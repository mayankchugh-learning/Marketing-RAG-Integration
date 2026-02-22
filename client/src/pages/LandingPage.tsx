import { Button } from "@/components/ui/button";
import { Building2, ArrowRight, ShieldCheck, Zap, BrainCircuit } from "lucide-react";

export function LandingPage() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-background">
      {/* Left Panel - Branding & Hero */}
      <div className="relative w-full md:w-5/12 lg:w-1/2 flex flex-col justify-between p-8 md:p-16 lg:p-24 overflow-hidden border-b md:border-b-0 md:border-r border-border/50">
        {/* Subtle dynamic background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-accent/20 z-0"></div>
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-primary/20 blur-3xl rounded-full opacity-50"></div>
        <div className="absolute top-1/2 -right-20 w-80 h-80 bg-accent/30 blur-3xl rounded-full opacity-50"></div>

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/25">
            <Building2 className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="font-display font-bold text-2xl tracking-tight text-foreground">Nexus CRM</span>
        </div>

        <div className="relative z-10 mt-20 mb-20 md:mt-0 md:mb-0">
          <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold leading-[1.1] tracking-tight text-foreground">
            The Multi-Agent <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Intelligence Layer</span>
          </h1>
          <p className="mt-6 text-lg text-muted-foreground max-w-md leading-relaxed">
            Elevate your enterprise workflow with context-aware RAG, automated pipelines, and intelligent lead synthesis.
          </p>

          <div className="mt-12 space-y-6">
            <div className="flex items-center gap-4 text-sm font-medium text-foreground/80">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center"><BrainCircuit className="w-4 h-4 text-primary" /></div>
              Marketing RAG Integration
            </div>
            <div className="flex items-center gap-4 text-sm font-medium text-foreground/80">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center"><Zap className="w-4 h-4 text-primary" /></div>
              MultiModel Agent Synthesis
            </div>
            <div className="flex items-center gap-4 text-sm font-medium text-foreground/80">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center"><ShieldCheck className="w-4 h-4 text-primary" /></div>
              Enterprise-Grade Audit Trails
            </div>
          </div>
        </div>

        <div className="relative z-10 text-sm text-muted-foreground">
          © {new Date().getFullYear()} Nexus Enterprise Systems.
        </div>
      </div>

      {/* Right Panel - Login CTA */}
      <div className="w-full md:w-7/12 lg:w-1/2 flex items-center justify-center p-8 md:p-16 lg:p-24 bg-card/30 backdrop-blur-sm">
        <div className="w-full max-w-md space-y-8 text-center">
          <div className="space-y-3">
            <h2 className="font-display text-3xl font-bold tracking-tight">Welcome Back</h2>
            <p className="text-muted-foreground">
              Sign in to your workspace to continue managing your enterprise pipeline.
            </p>
          </div>

          <Button 
            size="lg" 
            className="w-full h-14 text-base font-semibold shadow-xl shadow-primary/20 hover:shadow-2xl hover:shadow-primary/30 transition-all duration-300 group"
            onClick={handleLogin}
          >
            Authenticate Workspace
            <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Button>

          <p className="text-xs text-muted-foreground">
            By authenticating, you agree to our Enterprise Terms of Service and Privacy Policy.
          </p>
        </div>
      </div>
    </div>
  );
}
