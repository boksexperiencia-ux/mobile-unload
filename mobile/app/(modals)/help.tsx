import React from 'react';
import { HelpCenterScreen } from '../../src/features/help/screens/HelpCenterScreen';

export default function HelpModal() {
  return <HelpCenterScreen navigation={{ goBack: () => {} }} />;
}