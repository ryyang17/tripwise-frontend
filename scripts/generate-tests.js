#!/usr/bin/env node

/**
 * Test Generator Script
 * Generates boilerplate test files for React components
 */

const fs = require('fs');
const path = require('path');

// Configuration
const COMPONENTS_DIR = path.join(__dirname, '../src/components');
const TESTS_DIR = path.join(__dirname, '../src/test/components');
const EXISTING_TESTS = [
  'CreateBudget.test.tsx',
  'EditBudget.test.tsx',
  'BudgetOverview.test.tsx',
  'CurrencySelector.test.tsx'
];

// Template for basic component test
const generateTestTemplate = (componentName, componentPath, hasTheme = true, hasParams = false) => {
  const relativeComponentPath = path.relative(TESTS_DIR, componentPath).replace(/\\/g, '/');
  
  return `import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import ${componentName} from '${relativeComponentPath}';
import '@testing-library/jest-dom';

// Mock hooks and dependencies
const mockNavigate = vi.fn();
${hasParams ? `const mockParams = { tripId: '1' };` : ''}

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate${hasParams ? ',\n    useParams: () => mockParams' : ''}
  };
});

// Add more mocks as needed based on component dependencies

const render${componentName} = (${hasTheme ? "theme: 'dark' | 'light' = 'light'" : ''}) => {
  return render(
    <BrowserRouter>
      <${componentName}${hasTheme ? ' theme={theme}' : ''} />
    </BrowserRouter>
  );
};

describe('${componentName} Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should render without crashing', () => {
      render${componentName}();
      
      // Add specific assertions based on your component
      expect(screen.getByRole('heading')).toBeInTheDocument();
    });

    it('should render main UI elements', () => {
      render${componentName}();
      
      // TODO: Add assertions for key UI elements
      // Example: expect(screen.getByText(/some text/i)).toBeInTheDocument();
    });
  });

  describe('User Interactions', () => {
    it('should handle form submission', async () => {
      render${componentName}();
      
      // TODO: Implement form interaction tests
      // Example:
      // const submitButton = screen.getByRole('button', { name: /submit/i });
      // fireEvent.click(submitButton);
      // await waitFor(() => {
      //   expect(mockNavigate).toHaveBeenCalled();
      // });
    });

    it('should handle navigation', () => {
      render${componentName}();
      
      // TODO: Test navigation behavior
    });
  });

  describe('Data Loading', () => {
    it('should fetch and display data', async () => {
      render${componentName}();
      
      // TODO: Test data loading
      // await waitFor(() => {
      //   expect(screen.getByText(/data/i)).toBeInTheDocument();
      // });
    });
  });

  describe('Error Handling', () => {
    it('should handle errors gracefully', async () => {
      render${componentName}();
      
      // TODO: Test error scenarios
    });
  });

  ${hasTheme ? `describe('Theme Support', () => {
    it('should render with light theme', () => {
      render${componentName}('light');
      
      expect(screen.getByRole('heading')).toBeInTheDocument();
    });

    it('should render with dark theme', () => {
      render${componentName}('dark');
      
      expect(screen.getByRole('heading')).toBeInTheDocument();
    });
  });` : ''}
});
`;
};

// Find all component files
function findComponents(dir, componentsList = []) {
  const files = fs.readdirSync(dir);
  
  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory()) {
      findComponents(filePath, componentsList);
    } else if (file.endsWith('.tsx') || file.endsWith('.jsx')) {
      const componentName = path.basename(file, path.extname(file));
      const testFileName = `${componentName}.test.tsx`;
      
      // Skip if test already exists
      if (!EXISTING_TESTS.includes(testFileName)) {
        componentsList.push({
          name: componentName,
          path: filePath,
          testPath: path.join(TESTS_DIR, testFileName)
        });
      }
    }
  });
  
  return componentsList;
}

// Main execution
function main() {
  console.log('🔍 Scanning for components...\n');
  
  const components = findComponents(COMPONENTS_DIR);
  
  if (components.length === 0) {
    console.log('✅ All components already have tests!');
    return;
  }
  
  console.log(`📝 Found ${components.length} components without tests:\n`);
  
  components.forEach((component, index) => {
    console.log(`${index + 1}. ${component.name}`);
  });
  
  console.log('\n🤖 Generating test files...\n');
  
  let generated = 0;
  
  components.forEach(component => {
    try {
      // Read component file to detect patterns
      const componentContent = fs.readFileSync(component.path, 'utf8');
      const hasTheme = componentContent.includes('theme');
      const hasParams = componentContent.includes('useParams');
      
      const testContent = generateTestTemplate(
        component.name,
        component.path,
        hasTheme,
        hasParams
      );
      
      fs.writeFileSync(component.testPath, testContent);
      console.log(`✅ Generated: ${path.basename(component.testPath)}`);
      generated++;
    } catch (error) {
      console.error(`❌ Failed to generate test for ${component.name}:`, error.message);
    }
  });
  
  console.log(`\n🎉 Successfully generated ${generated}/${components.length} test files!`);
  console.log('\n📋 Next steps:');
  console.log('1. Review generated test files in src/test/components/');
  console.log('2. Add specific test cases based on component functionality');
  console.log('3. Mock required hooks and services');
  console.log('4. Run: npx vitest run');
  console.log('\n💡 Tip: Use existing tests (CreateBudget, EditBudget) as reference for patterns');
}

// Run the script
main();
