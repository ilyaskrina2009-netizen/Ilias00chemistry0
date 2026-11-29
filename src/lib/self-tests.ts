import { parseFormula } from './chemistry-engine'
import { solidPrep, stockPrep, convertConcentration } from './calculators'
import { serialDilution } from './dilution-engine'
export type TestResult = { name: string; passed: boolean; detail: string }
export function runSelfTests(): TestResult[] {
  const tests: { name: string; run: () => boolean }[] = [
    { name: 'NaCl molar mass', run: () => Math.abs(parseFormula('NaCl').molarMass - 58.44) < 0.02 },
    { name: 'H2SO4 molar mass', run: () => Math.abs(parseFormula('H2SO4').molarMass - 98.079) < 0.02 },
    { name: 'Ca(OH)2 nested group', run: () => Math.abs(parseFormula('Ca(OH)2').molarMass - 74.092) < 0.02 },
    { name: 'CuSO4·5H2O hydrate', run: () => Math.abs(parseFormula('CuSO4·5H2O').molarMass - 249.68) < 0.05 },
    { name: 'Al2(SO4)3 grouped formula', run: () => Math.abs(parseFormula('Al2(SO4)3').molarMass - 342.15) < 0.05 },
    { name: 'Solid preparation and purity', run: () => Math.abs(solidPrep('NaCl', 1, 100, 'mL', 98).massG - 5.963) < 0.01 },
    { name: 'HCl 37% stock reference', run: () => Math.abs(stockPrep('HCl', 37, 1.19, 1, 100).stockM - 12.1) < 0.2 },
    { name: 'H2SO4 98% stock reference', run: () => Math.abs(stockPrep('H2SO4', 98, 1.84, 1, 100).stockM - 18.4) < 0.4 },
    { name: 'Sequential dilution series', run: () => Math.abs(serialDilution(1, 'M', 10, 3, 10)[2].finalM - 0.001) < 1e-12 },
    { name: 'M to mM conversion', run: () => Math.abs(convertConcentration(1, 'M', 'mM') - 1000) < 1e-9 },
    { name: 'mM to µM conversion', run: () => Math.abs(convertConcentration(1, 'mM', 'µM') - 1000) < 1e-9 },
    { name: 'g/L to M conversion', run: () => Math.abs(convertConcentration(58.44, 'g/L', 'M', 58.44) - 1) < 1e-9 },
    { name: 'Invalid formula rejected', run: () => { try { parseFormula('Xx2'); return false } catch { return true } } },
    {
      name: 'Dilution overflow rejected',
      run: () => {
        try { serialDilution(1, 'M', 1e308, 12, 10); return false }
        catch { return true }
      }
    }
  ]
  return tests.map(test => {
    try {
      const passed = test.run()
      return { name: test.name, passed, detail: passed ? 'Passed' : 'Check returned outside tolerance' }
    } catch (error) {
      return { name: test.name, passed: false, detail: error instanceof Error ? error.message : 'Unexpected test error' }
    }
  })
}
