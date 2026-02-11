import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Leaf, Menu, X, LogOut, User, Settings, BarChart3, Wrench, DollarSign, Calendar } from "lucide-react";
import { useState } from "react";

export default function Navigation() {
  const { user, logout } = useAuth();
  const [location, navigate] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (path: string) => location === path;

  return (
    <>
      {/* Desktop Navigation */}
      <nav className="hidden md:block bg-white border-b border-border sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between gap-8">
          {/* Logo */}
          <div className="flex items-center gap-2 cursor-pointer flex-shrink-0" onClick={() => navigate("/")}>
            <Leaf className="w-6 h-6 text-green-600" />
            <span className="font-bold text-lg text-foreground">OpenSport</span>
          </div>

          {/* Main Navigation */}
          <div className="flex items-center gap-1 flex-1">
            <Button
              variant={isActive("/") ? "default" : "ghost"}
              onClick={() => navigate("/")}
              size="sm"
            >
              Accueil
            </Button>
            <Button
              variant={isActive("/calendar") ? "default" : "ghost"}
              onClick={() => navigate("/calendar")}
              size="sm"
              className="gap-1"
            >
              <Calendar className="w-4 h-4" />
              Calendrier
            </Button>
          </div>

          {/* Reservations Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                Réservations
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => navigate("/reserve/school")}>
                Réservation scolaire
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate("/reserve/punctual")}>
                Réservation ponctuelle
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Admin Dropdown */}
          {user?.role === "admin" && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="bg-green-50">
                  Admin
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => navigate("/dashboard")} className="gap-2">
                  <BarChart3 className="w-4 h-4" />
                  Tableau de bord
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate("/equipment")} className="gap-2">
                  <Settings className="w-4 h-4" />
                  Équipements
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate("/maintenance")} className="gap-2">
                  <Wrench className="w-4 h-4" />
                  Maintenances
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate("/pricing")} className="gap-2">
                  <DollarSign className="w-4 h-4" />
                  Tarifs
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          {/* User Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2">
                <User className="w-4 h-4" />
                {user?.name || "Utilisateur"}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => navigate("/profile")} className="gap-2">
                <User className="w-4 h-4" />
                Mon profil
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={logout} className="gap-2 text-red-600">
                <LogOut className="w-4 h-4" />
                Déconnexion
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </nav>

      {/* Mobile Navigation */}
      <div className="md:hidden bg-white border-b border-border sticky top-0 z-50">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-2">
            <Leaf className="w-6 h-6 text-green-600" />
            <span className="font-bold text-lg text-foreground">OpenSport</span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </Button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="border-t border-border p-4 space-y-2">
            <Button
              variant={isActive("/") ? "default" : "ghost"}
              onClick={() => {
                navigate("/");
                setMobileMenuOpen(false);
              }}
              className="w-full justify-start"
            >
              Accueil
            </Button>
            <Button
              variant={isActive("/calendar") ? "default" : "ghost"}
              onClick={() => {
                navigate("/calendar");
                setMobileMenuOpen(false);
              }}
              className="w-full justify-start gap-2"
            >
              <Calendar className="w-4 h-4" />
              Calendrier
            </Button>

            <div className="py-2 border-t border-border">
              <p className="text-xs font-semibold text-muted-foreground px-2 mb-2">Réservations</p>
              <Button
                variant={isActive("/reserve/school") ? "default" : "ghost"}
                onClick={() => {
                  navigate("/reserve/school");
                  setMobileMenuOpen(false);
                }}
                className="w-full justify-start"
                size="sm"
              >
                Réservation scolaire
              </Button>
              <Button
                variant={isActive("/reserve/punctual") ? "default" : "ghost"}
                onClick={() => {
                  navigate("/reserve/punctual");
                  setMobileMenuOpen(false);
                }}
                className="w-full justify-start"
                size="sm"
              >
                Réservation ponctuelle
              </Button>
            </div>

            {user?.role === "admin" && (
              <div className="py-2 border-t border-border">
                <p className="text-xs font-semibold text-muted-foreground px-2 mb-2">Administration</p>
                <Button
                  variant={isActive("/dashboard") ? "default" : "ghost"}
                  onClick={() => {
                    navigate("/dashboard");
                    setMobileMenuOpen(false);
                  }}
                  className="w-full justify-start gap-2"
                  size="sm"
                >
                  <BarChart3 className="w-4 h-4" />
                  Tableau de bord
                </Button>
                <Button
                  variant={isActive("/equipment") ? "default" : "ghost"}
                  onClick={() => {
                    navigate("/equipment");
                    setMobileMenuOpen(false);
                  }}
                  className="w-full justify-start gap-2"
                  size="sm"
                >
                  <Settings className="w-4 h-4" />
                  Équipements
                </Button>
                <Button
                  variant={isActive("/maintenance") ? "default" : "ghost"}
                  onClick={() => {
                    navigate("/maintenance");
                    setMobileMenuOpen(false);
                  }}
                  className="w-full justify-start gap-2"
                  size="sm"
                >
                  <Wrench className="w-4 h-4" />
                  Maintenances
                </Button>
                <Button
                  variant={isActive("/pricing") ? "default" : "ghost"}
                  onClick={() => {
                    navigate("/pricing");
                    setMobileMenuOpen(false);
                  }}
                  className="w-full justify-start gap-2"
                  size="sm"
                >
                  <DollarSign className="w-4 h-4" />
                  Tarifs
                </Button>
              </div>
            )}

            <div className="py-2 border-t border-border">
              <Button
                variant={isActive("/profile") ? "default" : "ghost"}
                onClick={() => {
                  navigate("/profile");
                  setMobileMenuOpen(false);
                }}
                className="w-full justify-start gap-2"
                size="sm"
              >
                <User className="w-4 h-4" />
                Mon profil
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  logout();
                  setMobileMenuOpen(false);
                }}
                className="w-full justify-start gap-2 text-red-600 mt-2"
                size="sm"
              >
                <LogOut className="w-4 h-4" />
                Déconnexion
              </Button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
