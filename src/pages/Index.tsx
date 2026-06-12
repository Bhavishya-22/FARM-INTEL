import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Hero } from "@/components/Hero";
import { CropRecommendations } from "@/components/CropRecommendations";
import { Features } from "@/components/Features";
import { Community } from "@/components/Community";
import { Footer } from "@/components/Footer";

const Index = () => {
  const { user, logout } = useAuth();
  const [selectedSoilType, setSelectedSoilType] = useState<string>("");
  const [selectedLocation, setSelectedLocation] = useState<string>("");
  const [selectedSeason, setSelectedSeason] = useState<string>("");

  const handleRecommendationsUpdate = (soilType: string, location: string, season: string) => {
    setSelectedSoilType(soilType);
    setSelectedLocation(location);
    setSelectedSeason(season);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="flex justify-between items-center p-4 bg-white shadow">
        <h1 className="text-xl font-bold">FARM INTEL</h1>
        <div className="flex items-center space-x-4">
          <span>Welcome, {user?.username}</span>
          <Button onClick={logout} variant="outline">Logout</Button>
        </div>
      </header>
      <Hero onRecommendationsUpdate={handleRecommendationsUpdate} />
      <CropRecommendations
        soilType={selectedSoilType}
        location={selectedLocation}
        season={selectedSeason}
      />
      <Features />
      <Community />
      <Footer />
    </div>
  );
};

export default Index;
