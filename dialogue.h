#ifndef DIALOGUE_H
#define DIALOGUE_H

#include "move.h"
#include "board.h"

typedef enum {
    DIALOGUE_THINKING = 0,
    DIALOGUE_NORMAL_MOVE,
    DIALOGUE_CHEAT_MOVE,
    DIALOGUE_PLAYER_COMPLAINT_RESPONSE,
    DIALOGUE_CHECK,
    DIALOGUE_CHECKMATE_WIN,
    DIALOGUE_DEFEAT
} DialogueType;

const char* dialogue_get_line(DialogueType type, const Move *move, const Board *board);
const char* dialogue_get_protest_response(const Move *last_ai_move);

#endif // DIALOGUE_H
