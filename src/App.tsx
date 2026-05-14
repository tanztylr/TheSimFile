/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
/* 
  We import icons from Lucide-React to give the app a modern feel.
  Lucide is a standard choice for clean, minimalist interfaces.
*/
import { 
  Users, 
  Sparkles, 
  Dna, 
  Heart, 
  Briefcase, 
  MapPin, 
  Flame, 
  ChevronRight, 
  RotateCcw,
  BookOpen,
  Zap,
  Target,
  Trash2,
  ExternalLink,
  History
} from 'lucide-react';

/* 
  --- DATA STORAGE ---
  We store all the possible Sims traits, careers, and names here.
  In a bigger app, this might come from a database, but keeping it in a 
  simple object makes it easy for beginners to edit or add new options!
*/
const GENERATION_DATA = {
  names: {
    lastNames: ["Goth", "Vatore", "Pancakes", "Lothario", "Landgraab", "Pleasant", "Dreamer", "Caliente", "Behr", "Bjergsen", "Villareal", "Feng"],
    firstNames: ["Bella", "Mortimer", "Caleb", "Lilith", "Bob", "Eliza", "Don", "Mary-Sue", "Daniel", "Angela", "Lilith", "Dirk", "Cassandra", "Alexander", "Nina", "Dina", "Candy", "Clara", "Luna", "Max"]
  },
  traits: [
    "Ambitious", "Cheerful", "Creative", "Genius", "Gloomy", "Goofball", "Hot-Headed", "Romantic", "Self-Assured", "Slob", "Snob", 
    "Unflirty", "Materialistic", "Mean", "Neat", "Outgoing", "Perfectionist", "Active", "Bookworm", "Foodie", "Geek", "Music Lover"
  ],
  aspirations: [
    "Serial Romantic", "Soulmate", "Big Happy Family", "Successful Lineage", "Public Enemy", "Chief of Mischief", "Renaissance Sim", 
    "Computer Whiz", "Musical Genius", "Master Mixologist", "The Curator", "Angling Ace", "Frend of the Animals", "Bodybuilder"
  ],
  careers: [
    "Business", "Criminal", "Culinary", "Entertainer", "Painter", "Secret Agent", "Style Influencer", "Tech Guru", "Writer", 
    "Astronaut", "Athlete", "Doctor", "Detective", "Scientist", "Military", "Conservationist", "Education", "Law"
  ],
  worlds: [
    "Willow Creek", "Oasis Springs", "Newcrest", "Windenburg", "San Myshuno", "Forgotten Hollow", "Brindleton Bay", 
    "Del Sol Valley", "Strangerville", "Sulani", "Glimmerbrook", "Britechester", "Evergreen Harbor", "Mt. Komorebi", 
    "Henford-on-Bagley", "San Sequoia", "Copperdale", "Chestnut Ridge", "Tomarang", "Moonwood Mill", "Tartosa", "Selvadorada"
  ],
  dynamics: [
    "Secret Admirer", "Rivalry", "Strained Relationship", "Deep Trust", "Unrequited Love", "Sibling Rivalry", "Forbidden Romance", 
    "Mentor & Protégé", "Codependency", "Roommate Tension", "Former Lovers", "Inheritance Dispute"
  ],
  hooks: [
    "One member is hiding a massive secret from the rest of the household.",
    "A mysterious inheritance comes with a catch: nobody can leave the house for a week.",
    "The household is actually a social experiment run by a secret agency.",
    "Two members are competing for the same promotion at work.",
    "A ghost of a former resident is causing chaos in the kitchen.",
    "The youngest member is actually the one in charge of the family finances.",
    "One Sim is convinced they are an alien, whether they are or not.",
    "A long-lost relative is about to show up with baggage."
  ]
};

/* 
  --- TYPES ---
  TypeScript helps us catch bugs by defining the "shape" of our data.
  If you're a beginner, think of these as "rules" for your variables.
*/
type Vibe = 'Chaos & Mayhem' | 'Cozy & Domestic' | 'Ambitious & Cutthroat';
type Pack = 
  | 'Base Game' 
  | 'Eco Lifestyle' 
  | 'Nifty Knitting' 
  | 'Get Famous' 
  | 'Cottage Living' 
  | 'Growing Together' 
  | 'High School Years' 
  | 'Horse Ranch' 
  | 'For Rent' 
  | 'City Living' 
  | 'Discover University' 
  | 'Snowy Escape' 
  | 'Vampires' 
  | 'Werewolves' 
  | 'Realm of Magic' 
  | 'StrangerVille' 
  | 'Jungle Adventure';
type Screen = 'title' | 'generator' | 'results' | 'archives';

interface Sim {
  id: string;
  firstName: string;
  lastName: string;
  traits: string[];
  aspiration: string;
  career: string;
}

interface Household {
  id: string;
  name: string;
  tagline: string;
  premise: string;
  members: Sim[];
  drama: string;
  hook: string;
  chemistry: number;
  world: string;
  aesthetic: string;
  timestamp: number;
}

// --- MAIN APPLICATION COMPONENT ---

export default function App() {
  /* 
    React "State" holds the current information of our app.
    When state changes, the screen automatically updates.
  */
  const [currentScreen, setCurrentScreen] = useState<Screen>('title');
  const [vibe, setVibe] = useState<Vibe>('Cozy & Domestic');
  const [pack, setPack] = useState<Pack>('Base Game');
  const [dramaLevel, setDramaLevel] = useState(50);
  const [householdSize, setHouseholdSize] = useState(3);
  const [era, setEra] = useState('Modern');
  const [lastGenerated, setLastGenerated] = useState<Household | null>(null);
  const [savedHouseholds, setSavedHouseholds] = useState<Household[]>([]);

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('auracare_sim_archives');
    if (saved) {
      try {
        setSavedHouseholds(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse archives", e);
      }
    }
  }, []);

  // Save to localStorage whenever savedHouseholds changes
  useEffect(() => {
    localStorage.setItem('auracare_sim_archives', JSON.stringify(savedHouseholds));
  }, [savedHouseholds]);

  /* 
    --- GENERATION ENGINE ---
    This function creates a new household based on the user's settings.
    It picks random values from our GENERATION_DATA lists.
  */
  const generateHousehold = () => {
    const lastName = GENERATION_DATA.names.lastNames[Math.floor(Math.random() * GENERATION_DATA.names.lastNames.length)];
    
    // Step 1: Create the Sims themselves
    const members: Sim[] = Array.from({ length: householdSize }).map((_, i) => {
      // Logic to pick 3 UNIQUE traits
      const availableTraits = [...GENERATION_DATA.traits];
      const selectedTraits: string[] = [];
      for (let j = 0; j < 3; j++) {
        const randomIndex = Math.floor(Math.random() * availableTraits.length);
        selectedTraits.push(availableTraits.splice(randomIndex, 1)[0]);
      }

      return {
        id: Math.random().toString(36).substr(2, 9),
        firstName: GENERATION_DATA.names.firstNames[Math.floor(Math.random() * GENERATION_DATA.names.firstNames.length)],
        lastName,
        traits: selectedTraits,
        aspiration: GENERATION_DATA.aspirations[Math.floor(Math.random() * GENERATION_DATA.aspirations.length)],
        career: GENERATION_DATA.careers[Math.floor(Math.random() * GENERATION_DATA.careers.length)]
      };
    });

    // Step 2: Create a unique story premise
    const drama = vibe === 'Chaos & Mayhem' 
      ? "Constant arguments, broken appliances, and questionable life choices."
      : vibe === 'Ambitious & Cutthroat' 
      ? "A high-stakes power struggle where everyone wants the corner office."
      : "Heartfelt conversations over tea and a suspiciously perfect garden.";

    // Step 3: Mix in adjectives for the tagline
    const adjectives = ["Twisted", "Golden", "Radiant", "Forgotten", "Shattered", "Hidden"];
    const nouns = ["Legacy", "Dream", "Secret", "Empire", "Family", "Covenant"];
    const tagline = `A ${adjectives[Math.floor(Math.random() * adjectives.length)]} ${nouns[Math.floor(Math.random() * nouns.length)]} in ${era} times.`;

    // Step 4: Bundle it all into a 'Household' object
    const household: Household = {
      id: Math.random().toString(36).substr(2, 9),
      name: `The ${lastName} Family`,
      tagline,
      premise: `This ${vibe.toLowerCase()} household revolves around ${members[0].firstName}'s ${members[0].aspiration.toLowerCase()} and the ensuing tension with ${members[1]?.firstName || 'the neighbors'}.`,
      members,
      drama: GENERATION_DATA.dynamics[Math.floor(Math.random() * GENERATION_DATA.dynamics.length)],
      hook: GENERATION_DATA.hooks[Math.floor(Math.random() * GENERATION_DATA.hooks.length)],
      chemistry: Math.floor(Math.random() * (100 - dramaLevel)) + (dramaLevel / 2),
      world: GENERATION_DATA.worlds[Math.floor(Math.random() * GENERATION_DATA.worlds.length)],
      aesthetic: `${pack} style with ${era} undertones.`,
      timestamp: Date.now()
    };

    setLastGenerated(household);
    setCurrentScreen('results');
  };

  const archiveHousehold = () => {
    if (!lastGenerated) return;
    
    // Check if already archived
    if (savedHouseholds.some(h => h.id === lastGenerated.id)) return;
    
    setSavedHouseholds(prev => [lastGenerated, ...prev]);
    // Optional: could show a little toast or feedback here
  };

  const deleteFromArchive = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSavedHouseholds(prev => prev.filter(h => h.id !== id));
  };

  const isArchived = lastGenerated && savedHouseholds.some(h => h.id === lastGenerated.id);

  return (
    <div className="min-h-screen bg-[#f8f7f2] text-[#1a1a1a] font-sans selection:bg-orange-500 selection:text-white border-8 border-teal-800">
      {/* 
        The "Editorial Aesthetic" uses a warm paper-like background 
        and sharp, heavy borders (Neobrutalist style).
      */}
      
      <main className="relative z-10 max-w-6xl mx-auto min-h-[calc(100vh-1rem)] flex flex-col pt-8 pb-16">
        <AnimatePresence mode="wait">
          
          {/* TITLE SCREEN: Redesigned for Editorial Look */}
          {currentScreen === 'title' && (
            <motion.div 
              key="title"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col items-center justify-center flex-1 text-center px-4 py-20"
              id="title-screen"
            >
              <div className="mb-12 relative">
                <motion.div 
                  className="bg-teal-800 w-20 h-20 rounded-none flex items-center justify-center shadow-[6px_6px_0px_0px_rgba(249,115,22,1)] mb-8 mx-auto border-2 border-black"
                  animate={{ rotate: [0, 2, -2, 0] }}
                  transition={{ repeat: Infinity, duration: 5 }}
                >
                  <Users className="text-white w-10 h-10" />
                </motion.div>
                <h1 className="text-7xl md:text-9xl font-serif font-black uppercase tracking-tighter text-teal-900 leading-none">
                  TheSimFile<span className="text-orange-500">.</span>
                </h1>
                <p className="mt-4 text-[10px] md:text-sm font-bold uppercase tracking-[0.2em] text-teal-700 max-w-lg mx-auto leading-relaxed border-y-2 border-teal-800/20 py-4 mt-8">
                  Build unforgettable households filled with chemistry, conflict, and storytelling potential.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-6 w-full max-w-xl">
                <button 
                  id="generate-btn"
                  onClick={() => setCurrentScreen('generator')}
                  className="flex-1 bg-teal-800 hover:bg-teal-700 text-white font-black uppercase tracking-widest py-5 px-8 flex items-center justify-center gap-3 transition-all transform hover:-translate-y-1 hover:-translate-x-1 shadow-[8px_8px_0px_0px_rgba(20,20,20,1)] active:shadow-none active:translate-x-0 active:translate-y-0"
                >
                  <Sparkles size={20} />
                  Generate New Household
                </button>
                <button 
                  id="view-archives-btn"
                  onClick={() => setCurrentScreen('archives')}
                  className="flex-1 bg-white border-4 border-teal-800 text-teal-800 font-black uppercase tracking-widest py-5 px-8 flex items-center justify-center gap-2 transition-all transform hover:-translate-y-1 hover:-translate-x-1 shadow-[8px_8px_0px_0px_rgba(20,20,20,0.1)] active:shadow-none"
                >
                  <BookOpen size={20} />
                  Archives
                  {savedHouseholds.length > 0 && (
                    <span className="ml-2 bg-teal-800 text-white text-[10px] px-2 py-0.5 rounded-full">
                      {savedHouseholds.length}
                    </span>
                  )}
                </button>
              </div>
            </motion.div>
          )}

          {/* GENERATOR SCREEN: Side-by-side Layout Inspired by the Design */}
          {currentScreen === 'generator' && (
            <motion.div 
              key="generator"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col md:flex-row bg-[#ece9e1] border-2 border-teal-800 shadow-[12px_12px_0px_0px_rgba(20,20,20,0.1)] my-8"
              id="generator-section"
            >
              {/* Left Column: Sidebar Controls */}
              <aside className="w-full md:w-[350px] p-8 border-b-2 md:border-b-0 md:border-r-2 border-teal-800 space-y-8 bg-white">
                <div className="flex items-center gap-4 mb-2">
                  <button 
                    onClick={() => setCurrentScreen('title')}
                    className="p-2 border-2 border-teal-800 hover:bg-teal-50 rounded-none text-teal-800 transition-colors"
                  >
                    <RotateCcw size={18} />
                  </button>
                  <h2 className="text-xl font-serif font-black uppercase text-teal-900 italic tracking-tight">Parameters</h2>
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Simulation Vibe</label>
                    <div className="grid grid-cols-1 gap-2">
                      {['Cozy & Domestic', 'Chaos & Mayhem', 'Ambitious & Cutthroat'].map((v) => (
                        <button
                          key={v}
                          onClick={() => setVibe(v as Vibe)}
                          className={`text-left px-4 py-2 border-2 text-xs font-bold uppercase transition-all ${
                            vibe === v 
                              ? 'bg-teal-800 text-white border-teal-900' 
                              : 'bg-white border-teal-800 text-teal-800 hover:bg-teal-50'
                          }`}
                        >
                          {v}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Pack Influence</label>
                    <select 
                      value={pack}
                      onChange={(e) => setPack(e.target.value as Pack)}
                      className="w-full bg-white border-2 border-teal-800 p-3 text-xs font-bold uppercase focus:outline-none focus:bg-teal-50 transition-all text-teal-900"
                    >
                      <option value="Base Game">Base Game Essentials</option>
                      <option value="City Living">City Living (Urban Drama)</option>
                      <option value="Get Famous">Get Famous (Celebrity Noir)</option>
                      <option value="Cottage Living">Cottage Living (Simple Living)</option>
                      <option value="Growing Together">Growing Together (Family Milestones)</option>
                      <option value="High School Years">High School Years (Teen Angst)</option>
                      <option value="Eco Lifestyle">Eco Lifestyle (Sustainability)</option>
                      <option value="Horse Ranch">Horse Ranch (Rustic Life)</option>
                      <option value="For Rent">For Rent (Landlord Tension)</option>
                      <option value="Discover University">Discover University (Roommate Wars)</option>
                      <option value="Snowy Escape">Snowy Escape (Zen & Thrills)</option>
                      <option value="Vampires">Vampires (Eternal Conflict)</option>
                      <option value="Werewolves">Werewolves (Moonbound Secrets)</option>
                      <option value="Realm of Magic">Realm of Magic (Occult Mystery)</option>
                      <option value="StrangerVille">StrangerVille (Conspiracy)</option>
                      <option value="Jungle Adventure">Jungle Adventure (Exploration)</option>
                      <option value="Nifty Knitting">Nifty Knitting (Cozy Vibes)</option>
                    </select>
                  </div>

                  <div className="pt-4 border-t border-teal-100">
                    <div className="flex justify-between mb-4">
                      <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Drama Probability</label>
                      <span className="text-orange-600 font-black text-xs">{dramaLevel}%</span>
                    </div>
                    <input 
                      type="range" 
                      min="0" 
                      max="100" 
                      value={dramaLevel}
                      onChange={(e) => setDramaLevel(parseInt(e.target.value))}
                      className="w-full h-1 bg-teal-100 accent-teal-800 cursor-pointer"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-4">Household Scale</label>
                    <div className="flex flex-wrap gap-2">
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                        <button
                          key={s}
                          onClick={() => setHouseholdSize(s)}
                          className={`w-10 h-10 border-2 font-black text-xs transition-all ${
                            householdSize === s 
                              ? 'bg-orange-500 text-white border-orange-600' 
                              : 'bg-white border-teal-800 text-teal-800 hover:bg-teal-50'
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-8 p-4 bg-teal-900 text-white border-2 border-black italic text-[11px] leading-relaxed shadow-[4px_4px_0px_0px_rgba(20,20,20,1)]">
                    "Setting parameters for a high-fidelity simulation. Prepare for character-driven narrative shifts..."
                  </div>
                </div>
              </aside>

              {/* Right Column: Call to Action / Placeholder */}
              <div className="flex-1 p-12 flex flex-col items-center justify-center text-center space-y-6">
                <div className="w-32 h-32 border-4 border-dashed border-teal-300 rounded-full flex items-center justify-center">
                  <Zap size={48} className="text-teal-300" />
                </div>
                <h3 className="text-3xl font-serif font-black text-teal-900 italic">Ready for Processing</h3>
                <p className="text-sm text-gray-500 font-bold uppercase tracking-widest max-w-sm">
                  The generation engine is idling at 100% capacity. Click below to compile your dossier.
                </p>
                <button 
                  id="compile-btn"
                  onClick={generateHousehold}
                  className="bg-orange-500 hover:bg-orange-600 text-white font-black uppercase tracking-widest py-6 px-12 text-xl shadow-[8px_8px_0px_0px_rgba(20,20,20,1)] active:shadow-none active:translate-x-1 active:translate-y-1 transition-all"
                >
                  Compile Dossier
                </button>
              </div>
            </motion.div>
          )}

          {/* RESULTS SCREEN: The Editorial Dossier */}
          {currentScreen === 'results' && lastGenerated && (
            <motion.div 
              key="results"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="py-8 space-y-12"
              id="results-screen"
            >
              {/* Main Editorial Card */}
              <div className="bg-white border-4 border-teal-800 p-8 md:p-12 shadow-[16px_16px_0px_0px_rgba(20,20,20,0.05)] relative overflow-hidden" id="dossier-card">
                <div className="absolute top-0 right-0 w-64 h-64 bg-teal-800 opacity-[0.02] -mr-32 -mt-32 rounded-full" />
                
                {/* Header Profile */}
                <div className="border-b-[6px] border-double border-teal-800 pb-8 mb-10 flex flex-col md:flex-row justify-between items-start gap-6">
                  <div id="household-header">
                    <span className="bg-orange-500 text-white text-[10px] px-3 py-1 font-black uppercase tracking-widest mb-4 inline-block">Confidential Simulation #D-404</span>
                    <h2 className="text-5xl md:text-7xl font-serif font-black text-teal-900 leading-none tracking-tighter italic">
                      {lastGenerated.name}
                    </h2>
                    <p className="text-lg md:text-xl text-teal-700 font-bold uppercase tracking-tight mt-3 bg-teal-50 inline-block px-2">
                       "{lastGenerated.tagline}"
                    </p>
                  </div>
                  <div className="text-right bg-[#ece9e1] border-2 border-teal-800 p-6 shadow-[4px_4px_0px_0px_rgba(13,148,136,1)]" id="chemistry-meter">
                    <div className="text-[10px] font-black uppercase text-teal-700 tracking-widest mb-1">Chemistry Index</div>
                    <div className="text-5xl font-serif font-black text-teal-900 border-t border-teal-200 pt-1">
                      {lastGenerated.chemistry}%
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">
                  {/* Left Column: Story & World (3/5) */}
                  <div className="lg:col-span-3 space-y-10" id="premise-section">
                    <div className="p-6 bg-[#fcfbf7] border-l-8 border-teal-800 italic">
                      <h4 className="flex items-center gap-2 text-[10px] font-black text-teal-900 uppercase tracking-[0.2em] mb-4">
                        <Zap size={14} className="text-orange-500" />
                        Executive Premise
                      </h4>
                      <p className="text-lg md:text-xl text-gray-800 leading-relaxed font-medium" id="premise-text">
                        {lastGenerated.premise}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-3">
                        <h4 className="text-[10px] font-black uppercase text-teal-500 tracking-[0.3em] border-b pb-1">Dynamics</h4>
                        <div className="p-4 bg-teal-50 border-2 border-teal-200">
                          <p className="text-sm font-bold text-teal-900 leading-snug">{lastGenerated.drama}</p>
                          <p className="text-[10px] text-teal-600 mt-2 font-black uppercase">Level: Critical</p>
                        </div>
                      </div>
                      <div className="space-y-3" id="world-info">
                        <h4 className="text-[10px] font-black uppercase text-teal-500 tracking-[0.3em] border-b pb-1">World Placement</h4>
                        <div className="flex items-center gap-3 p-4 bg-white border-2 border-teal-800 shadow-[4px_4px_0px_0px_rgba(20,20,20,0.05)]">
                          <MapPin size={24} className="text-orange-500" />
                          <div>
                            <p className="text-xs font-black uppercase text-gray-400 leading-none mb-1">Primary Map</p>
                            <p className="text-lg font-serif font-black italic text-teal-900 leading-none">{lastGenerated.world}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="p-8 bg-teal-900 text-white border-2 border-black rotate-[-1deg] shadow-[8px_8px_0px_0px_rgba(249,115,22,1)]" id="hook-section">
                      <h4 className="text-[10px] font-black uppercase tracking-widest mb-4 flex items-center gap-2">
                        <Target size={16} className="text-orange-400" />
                        Confidential Gameplay Hook
                      </h4>
                      <p className="text-lg font-serif italic text-teal-50 leading-relaxed" id="hook-text">
                        "{lastGenerated.hook}"
                      </p>
                    </div>
                  </div>

                  {/* Right Column: The Subjects (2/5) */}
                  <div className="lg:col-span-2 space-y-6" id="members-grid-container">
                    <h4 className="text-[11px] font-black uppercase tracking-widest text-[#ea580c] mb-6 border-b-2 border-orange-200 pb-2 flex items-center justify-between">
                      <span>Household Subjects</span>
                      <span className="text-[9px] font-bold text-gray-400">Total: {lastGenerated.members.length}</span>
                    </h4>
                    
                    <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar" id="members-grid">
                      {lastGenerated.members.map((sim, index) => (
                        <div key={sim.id} className="flex gap-4 p-4 bg-[#fcfbf7] border-2 border-teal-800/10 hover:bg-white hover:border-teal-800 transition-all group member-card">
                          <div className="w-14 h-14 bg-teal-50 border-2 border-teal-800 flex flex-col items-center justify-center font-serif italic text-teal-900">
                            <span className="text-[10px] uppercase font-bold not-italic">S0{index + 1}</span>
                            <span className="text-xl font-black">{sim.firstName[0]}</span>
                          </div>
                          <div className="flex-1">
                            <p className="text-[10px] text-gray-400 font-black uppercase tracking-tighter mb-0.5">{sim.lastName}</p>
                            <h5 className="font-serif font-black text-lg text-teal-900 italic leading-none mb-2">{sim.firstName}</h5>
                            <div className="flex flex-wrap gap-2">
                              {sim.traits.map((t) => (
                                <span key={t} className="text-[9px] font-bold bg-teal-100 text-teal-800 px-2 py-0.5 rounded-none uppercase">{t}</span>
                              ))}
                              <span className="text-[9px] font-bold bg-orange-100 text-orange-800 px-2 py-0.5 rounded-none uppercase">{sim.career}</span>
                            </div>
                            <p className="text-[9px] text-gray-500 font-bold italic mt-2 uppercase tracking-wide">Aspiration: {sim.aspiration}</p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-8 p-4 border-2 border-dotted border-teal-200 text-center" id="aesthetic-info">
                      <p className="text-[10px] font-black uppercase text-teal-800 tracking-widest mb-1">Aesthetic Direction</p>
                      <p className="text-xs font-bold italic text-gray-600">{lastGenerated.aesthetic}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Editorial Action Bar */}
              <div className="flex flex-row gap-6 pt-6">
                <button 
                  id="regenerate-btn"
                  onClick={() => setCurrentScreen('generator')}
                  className="flex-1 bg-white border-4 border-teal-800 py-6 text-teal-800 font-black uppercase tracking-widest hover:bg-teal-50 transition-all flex items-center justify-center gap-3 shadow-[8px_8px_0px_0px_rgba(20,20,20,1)] active:shadow-none active:translate-y-1"
                >
                  <RotateCcw size={22} strokeWidth={3} />
                  Adjust Parameters
                </button>
                <button 
                  id="print-btn"
                  onClick={archiveHousehold}
                  className={`flex-1 py-6 text-white font-black uppercase tracking-widest border-4 transition-all flex items-center justify-center gap-3 shadow-[8px_8px_0px_0px_rgba(249,115,22,1)] active:shadow-none active:translate-y-1 ${
                    isArchived 
                    ? 'bg-teal-700 border-teal-900 cursor-default opacity-80' 
                    : 'bg-teal-800 border-teal-800 hover:bg-teal-700'
                  }`}
                >
                  {isArchived ? (
                    <>
                      <History size={22} strokeWidth={3} />
                      Archived
                    </>
                  ) : (
                    <>
                      <BookOpen size={22} strokeWidth={3} />
                      Archive Dossier
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          )}

          {/* ARCHIVES SCREEN: The Dossier Library */}
          {currentScreen === 'archives' && (
            <motion.div 
              key="archives"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col pt-8"
              id="archives-screen"
            >
              <div className="flex justify-between items-end mb-12 border-b-4 border-teal-800 pb-6">
                <div>
                  <button 
                    onClick={() => setCurrentScreen('title')}
                    className="text-xs font-black uppercase text-teal-600 mb-2 flex items-center gap-2 hover:text-orange-500 transition-colors"
                  >
                    <RotateCcw size={12} /> Return Home
                  </button>
                  <h2 className="text-6xl font-serif font-black italic text-teal-900 tracking-tighter">Library Archives</h2>
                </div>
                <div className="text-right hidden md:block">
                  <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Total Record Count</p>
                  <p className="text-3xl font-black text-teal-800">{savedHouseholds.length}</p>
                </div>
              </div>

              {savedHouseholds.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-20 border-4 border-dashed border-teal-200">
                  <BookOpen size={64} className="text-teal-200 mb-6" />
                  <p className="text-xl font-serif italic text-teal-800">Your records are currently empty.</p>
                  <p className="text-sm text-gray-400 font-bold uppercase tracking-widest mt-2">Generate and archive a dossier to begin the library.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {savedHouseholds.map((h) => (
                    <motion.div 
                      key={h.id}
                      onClick={() => {
                        setLastGenerated(h);
                        setCurrentScreen('results');
                      }}
                      className="bg-white border-2 border-teal-800 p-6 shadow-[8px_8px_0px_0px_rgba(20,20,20,0.05)] hover:shadow-[12px_12px_0px_0px_rgba(249,115,22,0.1)] transition-all cursor-pointer group relative"
                    >
                      <button 
                        onClick={(e) => deleteFromArchive(h.id, e)}
                        className="absolute top-4 right-4 p-2 text-gray-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                        title="Delete record"
                      >
                        <Trash2 size={16} />
                      </button>

                      <div className="mb-4">
                        <span className="text-[9px] font-black uppercase text-orange-500 bg-orange-50 px-2 py-0.5">Record #{h.id.toUpperCase()}</span>
                        <h3 className="text-2xl font-serif font-black italic text-teal-900 mt-2">{h.name}</h3>
                        <p className="text-xs text-gray-400 font-bold uppercase italic mt-1 truncate">"{h.tagline}"</p>
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t border-teal-50">
                        <div className="flex gap-1">
                          {h.members.slice(0, 3).map((m, i) => (
                            <div key={i} className="w-8 h-8 rounded-full bg-teal-800 border-2 border-white flex items-center justify-center text-[10px] font-black text-white ml-[-8px] first:ml-0 shadow-sm">
                              {m.firstName[0]}
                            </div>
                          ))}
                          {h.members.length > 3 && (
                            <div className="w-8 h-8 rounded-full bg-gray-100 border-2 border-white flex items-center justify-center text-[10px] font-black text-gray-500 ml-[-8px]">
                              +{h.members.length - 3}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-teal-800 group-hover:translate-x-1 transition-transform">
                          <span className="text-[10px] font-black uppercase tracking-widest">View File</span>
                          <ExternalLink size={14} />
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* Editorial Footer / Status Bar */}
      <footer className="bg-teal-900 text-white text-[9px] font-mono px-6 py-2 flex justify-between uppercase fixed bottom-0 left-0 right-0 z-50">
        <span className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-pulse" />
          Status: Simulation Logic Locked
        </span>
        <span className="hidden md:inline">Processing Data // Editorial-v2.0.4-Build</span>
        <span>SimFile Engine Ready</span>
      </footer>
    </div>
  );
}
