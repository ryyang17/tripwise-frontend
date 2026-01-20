import jsPDF from 'jspdf';
import { Trip } from '../types';
import type { TripParticipant } from '../types';
import { Budget } from '../types/Budget';
import { Activity } from '../types/itinerary';
import { Expense } from '../types/expense';
import { formatCurrency } from './apiCurrency';

export class PDFExportService {
  private static createHeader(doc: jsPDF, title: string): number {
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text(title, 20, 25);
    
    // Add generation date
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const date = new Date().toLocaleDateString();
    doc.text(`Generated on: ${date}`, 20, 35);
    
    return 50; // Return Y position for next content
  }

  private static addSectionHeader(doc: jsPDF, title: string, y: number): number {
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text(title, 20, y);
    return y + 10;
  }

  private static addKeyValue(doc: jsPDF, key: string, value: string, y: number): number {
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text(`${key}:`, 20, y);
    doc.setFont('helvetica', 'normal');
    doc.text(value, 80, y);
    return y + 8;
  }

  private static formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString();
  }

  static async exportTripToPDF(
    trip: Trip,
    activities?: Activity[],
    expenses?: Expense[],
    budget?: Budget,
    preferredCurrency: string = 'EUR',
    participants?: TripParticipant[]
  ): Promise<void> {
    const doc = new jsPDF();
    let yPosition = this.createHeader(doc, `Trip: ${trip.tripName}`);

    // Trip Details Section
    yPosition = this.addSectionHeader(doc, 'Trip Details', yPosition + 10);
    yPosition = this.addKeyValue(doc, 'Destination', trip.destination, yPosition);
    yPosition = this.addKeyValue(doc, 'Start Date', this.formatDate(trip.startDate), yPosition);
    yPosition = this.addKeyValue(doc, 'End Date', this.formatDate(trip.endDate), yPosition);
    yPosition = this.addKeyValue(doc, 'Transportation', trip.transportation || 'Not specified', yPosition);
    yPosition = this.addKeyValue(doc, 'Status', trip.isActive ? 'Active' : 'Inactive', yPosition);
    
    if (trip.description) {
      yPosition = this.addKeyValue(doc, 'Description', '', yPosition);
      // Handle long descriptions with text wrapping
      const splitText = doc.splitTextToSize(trip.description, 170);
      doc.text(splitText, 20, yPosition);
      yPosition += splitText.length * 6;
    }

    // Budget Section
    if (budget) {
      yPosition += 10;
      yPosition = this.addSectionHeader(doc, 'Budget Information', yPosition);
      yPosition = this.addKeyValue(doc, 'Total Budget', formatCurrency(budget.totalBudget, preferredCurrency), yPosition);
      
      if (expenses && expenses.length > 0) {
        const totalSpent = expenses.reduce((sum, expense) => sum + expense.amount, 0);
        const remaining = budget.totalBudget - totalSpent;
        yPosition = this.addKeyValue(doc, 'Total Spent', formatCurrency(totalSpent, preferredCurrency), yPosition);
        yPosition = this.addKeyValue(doc, 'Remaining', formatCurrency(remaining, preferredCurrency), yPosition);
      }
    }

    // Activities Section
    if (activities && activities.length > 0) {
      yPosition += 10;
      yPosition = this.addSectionHeader(doc, 'Planned Activities', yPosition);
      
      activities.forEach((activity, index) => {
        // Check if we need a new page
        if (yPosition > 250) {
          doc.addPage();
          yPosition = 20;
        }
        
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text(`${index + 1}. ${activity.name}`, 20, yPosition);
        yPosition += 8;
        
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        yPosition = this.addKeyValue(doc, 'Time', activity.time || 'Not specified', yPosition);
        yPosition = this.addKeyValue(doc, 'Location', activity.location, yPosition);
        yPosition = this.addKeyValue(doc, 'Estimated Cost', activity.estimatedCost.toString(), yPosition);
        
        if (activity.description) {
          doc.text('Description:', 20, yPosition);
          const splitText = doc.splitTextToSize(activity.description, 170);
          doc.text(splitText, 20, yPosition + 6);
          yPosition += splitText.length * 6 + 6;
        }
        
        yPosition += 5; // Space between activities
      });
    }

    // Expenses Section
    if (expenses && expenses.length > 0) {
      yPosition += 10;
      
      // Check if we need a new page
      if (yPosition > 200) {
        doc.addPage();
        yPosition = 20;
      }
      
      yPosition = this.addSectionHeader(doc, 'Expenses', yPosition);
      
      expenses.forEach((expense, index) => {
        // Check if we need a new page
        if (yPosition > 250) {
          doc.addPage();
          yPosition = 20;
        }
        
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.text(`${index + 1}. ${expense.description}`, 20, yPosition);
        yPosition += 8;
        
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        yPosition = this.addKeyValue(doc, 'Amount', formatCurrency(expense.amount, preferredCurrency), yPosition);
        yPosition = this.addKeyValue(doc, 'Category', expense.category.categoryName, yPosition);
        yPosition = this.addKeyValue(doc, 'Date', this.formatDate(expense.expenseDate), yPosition);

        // If this is a shared expense, include split details
        if (expense.isSharedExpense) {
          if (expense.customSplits && Object.keys(expense.customSplits).length > 0) {
            yPosition = this.addKeyValue(doc, 'Splits', '', yPosition);
            Object.entries(expense.customSplits).forEach(([participantIdStr, amt]) => {
              if (yPosition > 250) { doc.addPage(); yPosition = 20; }
              const pid = Number(participantIdStr);
              const name = participants?.find(p => p.participantId === pid)?.userName || `Participant ${pid}`;
              doc.text(`${name}: ${formatCurrency(amt, preferredCurrency)}`, 30, yPosition);
              yPosition += 6;
            });
          } else if (expense.splitWith && expense.splitWith.length > 0) {
            yPosition = this.addKeyValue(doc, 'Splits', '', yPosition);
            const perPerson = expense.amount / expense.splitWith.length;
            expense.splitWith.forEach(pid => {
              if (yPosition > 250) { doc.addPage(); yPosition = 20; }
              const name = participants?.find(p => p.participantId === pid)?.userName || `Participant ${pid}`;
              doc.text(`${name}: ${formatCurrency(perPerson, preferredCurrency)}`, 30, yPosition);
              yPosition += 6;
            });
          }
        }

        yPosition += 5; // Space between expenses
      });
    }

    // Save the PDF
    const fileName = `trip-${trip.tripName.replace(/[^a-z0-9]/gi, '_').toLowerCase()}-${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(fileName);
  }

  static async exportBudgetToPDF(
    budget: Budget,
    expenses?: Expense[],
    preferredCurrency: string = 'EUR',
    participants?: TripParticipant[]
  ): Promise<void> {
    const doc = new jsPDF();
    let yPosition = this.createHeader(doc, 'Budget Report');

    // Budget Details Section
    yPosition = this.addSectionHeader(doc, 'Budget Details', yPosition + 10);
    
    if (budget.trip) {
      yPosition = this.addKeyValue(doc, 'Trip', budget.trip.tripName, yPosition);
      yPosition = this.addKeyValue(doc, 'Destination', budget.trip.destination, yPosition);
    }
    
    yPosition = this.addKeyValue(doc, 'Total Budget', formatCurrency(budget.totalBudget, preferredCurrency), yPosition);
    yPosition = this.addKeyValue(doc, 'Currency', preferredCurrency, yPosition);
    
    if (budget.createdDate) {
      yPosition = this.addKeyValue(doc, 'Created', this.formatDate(budget.createdDate), yPosition);
    }

    // Expenses Summary
    if (expenses && expenses.length > 0) {
      yPosition += 10;
      yPosition = this.addSectionHeader(doc, 'Expense Summary', yPosition);
      
      const totalSpent = expenses.reduce((sum, expense) => sum + expense.amount, 0);
      const remaining = budget.totalBudget - totalSpent;
      const percentageUsed = ((totalSpent / budget.totalBudget) * 100).toFixed(1);
      
      yPosition = this.addKeyValue(doc, 'Total Spent', formatCurrency(totalSpent, preferredCurrency), yPosition);
      yPosition = this.addKeyValue(doc, 'Remaining', formatCurrency(remaining, preferredCurrency), yPosition);
      yPosition = this.addKeyValue(doc, 'Budget Used', `${percentageUsed}%`, yPosition);

      // Expenses by Category
      const expensesByCategory = expenses.reduce((acc, expense) => {
        const categoryName = expense.category.categoryName;
        if (!acc[categoryName]) {
          acc[categoryName] = { total: 0, count: 0 };
        }
        acc[categoryName].total += expense.amount;
        acc[categoryName].count += 1;
        return acc;
      }, {} as Record<string, { total: number; count: number }>);

      yPosition += 10;
      yPosition = this.addSectionHeader(doc, 'Expenses by Category', yPosition);
      
      Object.entries(expensesByCategory).forEach(([category, data]) => {
        yPosition = this.addKeyValue(doc, category, `${formatCurrency(data.total, preferredCurrency)} (${data.count} items)`, yPosition);
      });

      // Detailed Expenses List
      yPosition += 10;
      yPosition = this.addSectionHeader(doc, 'Detailed Expenses', yPosition);
      
      expenses.forEach((expense, index) => {
        // Check if we need a new page
        if (yPosition > 250) {
          doc.addPage();
          yPosition = 20;
        }
        
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.text(`${index + 1}. ${expense.description}`, 20, yPosition);
        yPosition += 8;
        
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        yPosition = this.addKeyValue(doc, 'Amount', formatCurrency(expense.amount, preferredCurrency), yPosition);
        yPosition = this.addKeyValue(doc, 'Category', expense.category.categoryName, yPosition);
        yPosition = this.addKeyValue(doc, 'Date', this.formatDate(expense.expenseDate), yPosition);
        // If this is a shared expense, include split details
        if (expense.isSharedExpense) {
          // Custom splits take precedence
          if (expense.customSplits && Object.keys(expense.customSplits).length > 0) {
            yPosition = this.addKeyValue(doc, 'Splits', '', yPosition);
            Object.entries(expense.customSplits).forEach(([participantIdStr, amt]) => {
              if (yPosition > 250) { doc.addPage(); yPosition = 20; }
              const pid = Number(participantIdStr);
              const name = participants?.find(p => p.participantId === pid)?.userName || `Participant ${pid}`;
              doc.text(`${name}: ${formatCurrency(amt, preferredCurrency)}`, 30, yPosition);
              yPosition += 6;
            });
          } else if (expense.splitWith && expense.splitWith.length > 0) {
            // Even split among listed participants
            yPosition = this.addKeyValue(doc, 'Splits', '', yPosition);
            const perPerson = expense.amount / expense.splitWith.length;
            expense.splitWith.forEach(pid => {
              if (yPosition > 250) { doc.addPage(); yPosition = 20; }
              const name = participants?.find(p => p.participantId === pid)?.userName || `Participant ${pid}`;
              doc.text(`${name}: ${formatCurrency(perPerson, preferredCurrency)}`, 30, yPosition);
              yPosition += 6;
            });
          }
        }

        yPosition += 5; // Space between expenses
      });
    }

    // Save the PDF
    const tripName = budget.trip?.tripName || 'Unknown Trip';
    const fileName = `budget-${tripName.replace(/[^a-z0-9]/gi, '_').toLowerCase()}-${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(fileName);
  }
}
