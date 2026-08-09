#ifndef CHEAT_H
#define CHEAT_H

#include <stdbool.h>
#include "board.h"
#include "move.h"

typedef enum {
    CHEAT_NONE = 0,
    CHEAT_TELEPORT = 1,          // 6.1 Move AI piece anywhere (e.g. Queen to arbitrary square/fake coord)
    CHEAT_DUPLICATE_QUEEN = 2,  // 6.2 Spawn a new Queen for AI
    CHEAT_REVIVE_PIECE = 3,      // 6.3 Revive captured AI piece
    CHEAT_FORCE_MOVE_PLAYER = 4, // 6.4 Forcibly move a player piece
    CHEAT_IGNORE_CHECK = 5,      // 6.5 Ignore check state
    CHEAT_SWAP_POSITIONS = 6,    // 6.6 Swap positions of 2 pieces
    CHEAT_TURN_SKIP = 7          // 6.7 Skip player turn / extra move
} CheatType;

const char* cheat_get_name(CheatType type);
bool cheat_can_execute(const Board *board, PieceColor ai_color, CheatType type);
bool cheat_generate_candidate(Board *board, PieceColor ai_color, CheatType type, Move *out_move);
bool cheat_apply(Board *board, const Move *cheat_move);

#endif // CHEAT_H
