#include "piece.h"

const char* piece_type_to_string(PieceType type) {
    switch (type) {
        case PIECE_PAWN:   return "Pawn";
        case PIECE_KNIGHT: return "Knight";
        case PIECE_BISHOP: return "Bishop";
        case PIECE_ROOK:   return "Rook";
        case PIECE_QUEEN:  return "Queen";
        case PIECE_KING:   return "King";
        default:           return "None";
    }
}

const char* piece_color_to_string(PieceColor color) {
    switch (color) {
        case COLOR_WHITE: return "White";
        case COLOR_BLACK: return "Black";
        default:          return "None";
    }
}

char piece_get_symbol(PieceType type, PieceColor color) {
    if (color == COLOR_NONE || type == PIECE_NONE) return '.';
    
    char c = '.';
    switch (type) {
        case PIECE_PAWN:   c = 'P'; break;
        case PIECE_KNIGHT: c = 'N'; break;
        case PIECE_BISHOP: c = 'B'; break;
        case PIECE_ROOK:   c = 'R'; break;
        case PIECE_QUEEN:  c = 'Q'; break;
        case PIECE_KING:   c = 'K'; break;
        default:           c = '.'; break;
    }
    
    // Black is lowercase, White is uppercase
    if (color == COLOR_BLACK) {
        c = (c >= 'A' && c <= 'Z') ? (c + 32) : c;
    }
    return c;
}

int piece_get_value(PieceType type) {
    switch (type) {
        case PIECE_PAWN:   return 100;
        case PIECE_KNIGHT: return 320;
        case PIECE_BISHOP: return 330;
        case PIECE_ROOK:   return 500;
        case PIECE_QUEEN:  return 900;
        case PIECE_KING:   return 20000;
        default:           return 0;
    }
}
