# Tetris Game Design Guidelines

## Design Approach
**Custom Retro Gaming Experience** - A fully functional Tetris game with a jungle temple aesthetic, combining classic arcade gameplay with atmospheric environmental design.

## Visual Theme & Layout

### Background System
- **Primary Background**: bg27_1765651480664.png (jungle/tropical plants) - tiled via background-repeat across entire viewport
- **Central Image**: main2_1765651423070.png (ancient temple) - positioned center, overlaying the tiled background
- **Game Field Integration**: 10x20 grid rendered within the dark central area of the temple image

### Core Layout Structure
```
┌─────────────────────────────────────────┐
│        Next Tetromino Preview           │
│              (centered)                  │
├──────────┬──────────────┬───────────────┤
│          │              │               │
│  SCORE   │  10x20 Grid  │   CONTROLS    │
│  LEVEL   │  Game Field  │   (keyboard   │
│ (trans-  │  (on temple  │   legend)     │
│  parent) │   graphic)   │  (transparent)│
│          │              │               │
└──────────┴──────────────┴───────────────┘
```

## Typography
- **Font Family**: Monospace font family for all UI text
- **Font Size**: 24px base size for UI elements (Score, Level, Controls)
- **Text Elements**:
  - Score display: "SCORE" label + numerical value
  - Level display: "LEVEL" label + numerical value  
  - Controls legend with symbols (←, →, ↑, ↓, ▬, P) and descriptions

## Game Field Specifications

### Grid System
- **Dimensions**: 10 columns × 20 rows
- **Cell Size**: Defined by single CSS variable for easy scaling
- **Visual Treatment**: Grid lines visible on playing field
- **Placement**: Centered within the dark temple area

### Tetromino Pieces
Seven distinct piece types, each with unique bright color (set via CSS variables):
- I-piece (straight line)
- O-piece (square)
- T-piece
- S-piece  
- Z-piece
- J-piece
- L-piece

Colors should be vibrant and highly visible against the dark temple background.

## UI Components

### Left Panel (Transparent Background)
```
SCORE
[numerical value]

LEVEL  
[numerical value]
```

### Right Panel (Transparent Background)
```
CONTROLS
← Move Left
→ Move Right
↑ Rotate
↓ Soft Drop
▬ Hard Drop
P Pause
```

### Next Piece Preview
- Positioned above game field, centered
- Shows upcoming tetromino piece
- Same colors as game pieces

### Overlay Screens

**Game Over Overlay**:
```
GAME OVER

Press ENTER to restart
```

**Pause Overlay**:
```
PAUSE

Press P to continue
```

Both overlays: dark semi-transparent background, centered white text

## Animations & Visual Effects

### Piece Movement
- Smooth falling animation (requestAnimationFrame for 60fps)
- Automatic descent every 1000ms (base speed)
- Visual feedback for rotation and movement

### Line Clearing
- Fade-out animation when lines are cleared
- Smooth collapse of rows above cleared lines

### Speed Progression
- Speed increases every level (decrease interval by 50ms)
- Visual indication of faster gameplay

## Spacing & Proportions
- Cell size controlled by single variable for responsive scaling
- Adequate padding around game field to showcase temple image
- Transparent panels positioned to not obscure key visual elements
- Maintain visibility of both background jungle and central temple imagery

## Color Scheme
Bright, saturated colors for tetromino pieces (each piece type gets unique color):
- High contrast against dark temple background
- Colors defined as CSS variables for easy theming
- Grid lines: subtle but visible
- UI text: white or light color for readability on transparent backgrounds

## Responsive Considerations
- Game scales to fit viewport while maintaining aspect ratio
- Cell size variable allows for dynamic scaling
- UI panels adjust positioning relative to game field
- Background images scale/tile appropriately

## Key Design Principles
1. **Retro Gaming Aesthetic**: Classic Tetris feel with modern visual polish
2. **Atmospheric Integration**: Game UI harmonizes with jungle temple theme
3. **Clear Visibility**: High contrast ensures gameplay clarity despite decorative backgrounds
4. **Smooth Performance**: 60fps animations for fluid gameplay experience
5. **Intuitive Layout**: Traditional Tetris UI patterns (score left, preview top, controls right)