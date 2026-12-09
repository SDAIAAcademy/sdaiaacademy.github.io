# FND-PRG-103 · Data Structures, Algorithms and Complexity

- Track: Data & AI Foundations
- Path: [Programming and Software Practice](../paths/FND-PRG.md)
- Level: Level 100 · Explain
- Format: Extended: 12 weekly three-hour sessions with labs, graded problem sets and a final project
- Total hours: 60 h
- Audience: beginner
- Status: Available
- Open the course: https://sdaiaacademy.github.io/fnd-prg-103/
- The whole course in one file: https://sdaiaacademy.github.io/fnd-prg-103/llms-full.txt
- Practice questions: https://sdaiaacademy.github.io/fnd-prg-103/practice.html

## Description

Participants implement the core data structures and algorithms in Python, measure them, and connect each to the data and model code they will write later. They build a dynamic array, a hash map, a heap, a search tree and a graph, analyse sorting and search by counting operations and by timing, and explain why a join, a deduplication or a nearest-neighbour lookup is fast or slow. The emphasis is reasoning about time and memory on realistic inputs, not interview puzzles.

## Learning outcomes

By the end, the participant can:

- Explain big-O notation and identify the cost class of a given piece of code.
- Compare arrays, linked structures, hash tables, heaps and trees by operation cost and memory layout.
- Implement a dynamic array, a hash map with collision handling, a binary heap and a binary search tree.
- Implement and measure sorting, binary search and graph traversal, and relate the timings to predicted complexity.
- Analyse a slow data-processing function and change its structure or algorithm to remove the bottleneck.
- Design and build a small in-memory index and defend its structures against a time and memory budget.

## Prerequisites

- [FND-PRG-101 · Python Programming for Data and AI](FND-PRG-101.md)
- Uses school algebra, including powers and logarithms

## Format and days

### Day 1: Counting the cost of code

- Counting operations, big-O and the three cases

### Day 2: Amortised cost and recursion

- Amortised cost, recursion and simple recurrences

### Day 3: Arrays, memory and linked lists

- Dynamic arrays, memory layout and linked lists

### Day 4: Hashing and dictionaries

- Hashing, collisions, load factor and Python's dictionaries

### Day 5: Sorting and binary search

- Comparison sorts, stable sort keys and binary search

### Day 6: Heaps and top-k

- Merge sort, binary heaps and top-k selection

### Day 7: Search trees and balance

- Binary search trees and balance

### Day 8: Tries for text prefixes

- Tries, prefix search and Arabic text

### Day 9: Graphs, traversal and shortest paths

- Breadth-first and depth-first search, and Dijkstra's algorithm

### Day 10: Memory and streaming

- Object overhead, contiguous data and streaming

### Day 11: Joins and deduplication

- Profiling, joins as hashing or sorting, and deduplication

### Day 12: Approximate lookups

- Edit distance, nearest neighbours and approximate indexes

### Day 13: Capstone defences


## Topics

### Cost models

- Counting operations and big-O
- Best, average and worst case
- Amortised cost
- Recursion, divide and conquer, and simple recurrences

### Sequences and hashing

- Dynamic arrays and memory layout
- Linked lists and when they lose
- Hashing, collisions and load factor
- How Python's dictionaries work

### Ordering and searching

- Comparison sorts and stable sort keys
- Binary search
- Heaps and top-k selection

### Trees and graphs

- Search trees and balance
- Tries for text prefixes
- Breadth-first and depth-first search
- Shortest paths with Dijkstra's algorithm

### Memory and data code

- Object overhead and contiguous data
- Streaming data that does not fit in memory
- Joins as hashing or sorting
- Nearest-neighbour search and why indexes approximate
- Edit distance by dynamic programming
