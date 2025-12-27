// NPL26 Premium Color Theme
export const Colors = {
  // Core backgrounds
  background: '#0A0F1E',      // Deep navy
  surface: '#121829',         // Card background
  surfaceLight: '#1A2340',    // Elevated surface

  // Accent colors
  primary: '#F4A900',         // Gold accent
  primaryLight: '#FFD54F',    // Light gold
  secondary: '#E8AC00',       // Darker gold

  // Text colors
  text: '#FFFFFF',            // Primary text
  textMuted: '#8B95A8',       // Muted/secondary text
  textDark: '#5C6577',        // Very muted text

  // Status colors
  success: '#22C55E',         // Verification success
  successLight: '#4ADE80',    // Light success
  error: '#EF4444',           // Error state
  warning: '#F59E0B',         // Warning state

  // Border and overlay
  border: '#1E2943',          // Subtle borders
  borderLight: '#2A3652',     // Lighter borders
  overlay: 'rgba(0, 0, 0, 0.7)', // Modal overlay

  // Gradients (as tuple for LinearGradient)
  gradientGold: ['#F4A900', '#FFD54F', '#E8AC00'] as const,
  gradientDark: ['#0A0F1E', '#121829', '#1A2340'] as const,
  gradientSuccess: ['#22C55E', '#4ADE80'] as const,
};

export default Colors;
