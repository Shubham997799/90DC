import React from 'react';
import {
  Target, Dumbbell, HeartPulse, GraduationCap, Code2, Briefcase,
  BookOpen, Zap, Sparkles, Wallet, Flame, Trophy, Star, Crown,
  Award, Shield, Footprints
} from 'lucide-react';

const ICON_MAP = {
  Target, Dumbbell, HeartPulse, GraduationCap, Code2, Briefcase,
  BookOpen, Zap, Sparkles, Wallet, Flame, Trophy, Star, Crown,
  Award, Shield, Footprints,
};

export default function IconMapper({ name, size = 20, color, className = '' }) {
  const Icon = ICON_MAP[name] || Target;
  return <Icon size={size} color={color} className={className} />;
}
