#ifndef MOVE_H
#define MOVE_H

#include <stdbool.h>
#include "piece.h"

typedef struct {
    int from_r, from_c;
    int to_r, to_c;
    PieceType promotion;
    bool is_castling;
    bool is_en_passant;
    
    // Cheat attributes
    bool is_cheat;
    int cheat_type; // 0 = NONE, 1 = TELEPORT, etc.
    char display_coord[64]; // e.g., "y5435345" or "e7 -> y5435345"
    char description[128];
} Move;

void move_init(Move *move, int fr, int fc, int tr, int tc);
void move_to_string(const Move *move, char *buffer, size_t buflen);

#endif // MOVE_H
