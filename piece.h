#ifndef PIECE_H
#define PIECE_H

#include <stdbool.h>

typedef enum {
    PIECE_NONE = 0,
    PIECE_PAWN,
    PIECE_KNIGHT,
    PIECE_BISHOP,
    PIECE_ROOK,
    PIECE_QUEEN,
    PIECE_KING
} PieceType;

typedef enum {
    COLOR_NONE = 0,
    COLOR_WHITE,
    COLOR_BLACK
} PieceColor;

typedef struct {
    PieceType type;
    PieceColor color;
    int row; // 0..7 (0 = rank 8, 7 = rank 1)
    int col; // 0..7 (0 = file a, 7 = file h)
    bool is_alive;
    bool has_moved;
    int id;  // Unique identifier for tracking pieces
} Piece;

// Utility functions
const char* piece_type_to_string(PieceType type);
const char* piece_color_to_string(PieceColor color);
char piece_get_symbol(PieceType type, PieceColor color);
int piece_get_value(PieceType type);

#endif // PIECE_H
