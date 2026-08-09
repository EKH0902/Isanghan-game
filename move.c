#include <stdio.h>
#include <string.h>
#include "move.h"

void move_init(Move *move, int fr, int fc, int tr, int tc) {
    if (!move) return;
    memset(move, 0, sizeof(Move));
    move->from_r = fr;
    move->from_c = fc;
    move->to_r = tr;
    move->to_c = tc;
    move->promotion = PIECE_NONE;
    move->is_castling = false;
    move->is_en_passant = false;
    move->is_cheat = false;
    move->cheat_type = 0;
    move->display_coord[0] = '\0';
    move->description[0] = '\0';
}

void move_to_string(const Move *move, char *buffer, size_t buflen) {
    if (!move || !buffer || buflen == 0) return;
    
    if (move->is_cheat && move->display_coord[0] != '\0') {
        snprintf(buffer, buflen, "%s", move->display_coord);
        return;
    }
    
    char f_file = 'a' + move->from_c;
    char f_rank = '8' - move->from_r;
    char t_file = 'a' + move->to_c;
    char t_rank = '8' - move->to_r;
    
    if (move->promotion != PIECE_NONE) {
        char p_char = 'q';
        if (move->promotion == PIECE_ROOK) p_char = 'r';
        else if (move->promotion == PIECE_BISHOP) p_char = 'b';
        else if (move->promotion == PIECE_KNIGHT) p_char = 'n';
        snprintf(buffer, buflen, "%c%c%c%c%c", f_file, f_rank, t_file, t_rank, p_char);
    } else {
        snprintf(buffer, buflen, "%c%c%c%c", f_file, f_rank, t_file, t_rank);
    }
}
