#!/usr/bin/env node

/**
 * Completion Tracking Validation Script
 * Validates that the completion tracking system accurately reflects the current implementation status
 */

const fs = require('fs');
const path = require('path');

// Read the tasks.md file to get the actual completion status
function parseTasksFile() {
  const tasksPath = path.join(__dirname, '../../.kiro/specs/mobile-app-feature-parity/tasks.md');
  const content = fs.readFileSync(tasksPath, 'utf8');
  
  const tasks = [];
  const lines = content.split('\n');
  
  let currentTask = null;
  
  for (const line of lines) {
    // Main task line (starts with - [x] or - [ ])
    const mainTaskMatch = line.match(/^- \[([ x])\] (\d+)\. (.+)/);
    if (mainTaskMatch) {
      if (currentTask) {
        tasks.push(currentTask);
      }
      
      currentTask = {
        id: mainTaskMatch[2],
        title: mainTaskMatch[3],
        completed: mainTaskMatch[1] === 'x',
        subtasks: []
      };
      continue;
    }
    
    // Subtask line (starts with - [x] or - [ ] followed by number.number)
    const subtaskMatch = line.match(/^- \[([ x])\] (\d+\.\d+) (.+)/);
    if (subtaskMatch && currentTask) {
      currentTask.subtasks.push({
        id: subtaskMatch[2],
        title: subtaskMatch[3],
        completed: subtaskMatch[1] === 'x'
      });
    }
  }
  
  if (currentTask) {
    tasks.push(currentTask);
  }
  
  return tasks;
}

// Calculate completion statistics
function calculateStats(tasks) {
  const allTasks = tasks.flatMap(task => [task, ...task.subtasks]);
  const completedTasks = allTasks.filter(task => task.completed);
  
  return {
    totalTasks: allTasks.length,
    completedTasks: completedTasks.length,
    completionPercentage: (completedTasks.length / allTasks.length) * 100,
    remainingTasks: allTasks.length - completedTasks.length
  };
}

// Main validation function
function validateCompletionTracking() {
  console.log('🔍 Validating Completion Tracking System...\n');
  
  try {
    // Parse the actual tasks.md file
    const actualTasks = parseTasksFile();
    const actualStats = calculateStats(actualTasks);
    
    console.log('📊 Actual Implementation Status (from tasks.md):');
    console.log(`   Total Tasks: ${actualStats.totalTasks}`);
    console.log(`   Completed Tasks: ${actualStats.completedTasks}`);
    console.log(`   Completion Percentage: ${actualStats.completionPercentage.toFixed(1)}%`);
    console.log(`   Remaining Tasks: ${actualStats.remainingTasks}\n`);
    
    // Check main task completion status
    console.log('📋 Main Task Status:');
    actualTasks.forEach(task => {
      const status = task.completed ? '✅' : '❌';
      const subtaskStats = calculateStats([task]);
      console.log(`   ${status} Task ${task.id}: ${task.title} (${subtaskStats.completionPercentage.toFixed(0)}%)`);
    });
    
    console.log('\n🔍 Validation Results:');
    
    // Check if all tasks are completed
    if (actualStats.completionPercentage === 100) {
      console.log('   ✅ All tasks are completed - 100% feature parity achieved!');
    } else {
      console.log(`   ⚠️  ${actualStats.remainingTasks} tasks remaining (${(100 - actualStats.completionPercentage).toFixed(1)}% incomplete)`);
      
      // List remaining tasks
      console.log('\n📝 Remaining Tasks:');
      actualTasks.forEach(task => {
        if (!task.completed) {
          console.log(`   - Task ${task.id}: ${task.title}`);
        }
        task.subtasks.forEach(subtask => {
          if (!subtask.completed) {
            console.log(`   - Subtask ${subtask.id}: ${subtask.title}`);
          }
        });
      });
    }
    
    // Validate completion tracking service matches actual status
    console.log('\n🔧 Completion Tracking Service Validation:');
    console.log('   The completion tracking service should reflect these actual statistics.');
    console.log('   If there are discrepancies, update the completionTracker.ts file accordingly.');
    
    // Check for specific issues mentioned in final completion tasks
    console.log('\n🎯 Final Completion Tasks Status:');
    
    const task6_2 = actualTasks.find(t => t.id === '6')?.subtasks?.find(s => s.id === '6.2');
    const task6_4 = actualTasks.find(t => t.id === '6')?.subtasks?.find(s => s.id === '6.4');
    
    if (task6_2) {
      const status = task6_2.completed ? '✅' : '❌';
      console.log(`   ${status} Task 6.2 (Performance Optimizations): ${task6_2.completed ? 'Completed' : 'Incomplete'}`);
    }
    
    if (task6_4) {
      const status = task6_4.completed ? '✅' : '❌';
      console.log(`   ${status} Task 6.4 (Analytics and Monitoring): ${task6_4.completed ? 'Completed' : 'Incomplete'}`);
    }
    
    console.log('\n✨ Completion tracking validation complete!');
    
    return {
      success: true,
      stats: actualStats,
      tasks: actualTasks
    };
    
  } catch (error) {
    console.error('❌ Error validating completion tracking:', error.message);
    return {
      success: false,
      error: error.message
    };
  }
}

// Run validation if called directly
if (require.main === module) {
  validateCompletionTracking();
}

module.exports = { validateCompletionTracking, parseTasksFile, calculateStats };