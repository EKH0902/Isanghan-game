#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>
#include "board.h"
#include "rules.h"
#include "ai.h"
#include "cheat.h"
#include "dialogue.h"
#include "ui.h"
#include "save.h"

#include <unistd.h>

static void handle_api_mode(int argc, char *argv[]) {
    // API Mode for Web Integration:
    // Arguments:
    // --api ai_step <level> <personality> <depth>
    if (argc >= 3 && strcmp(argv[2], "ai_step") == 0) {
        int level = (argc >= 4) ? atoi(argv[3]) : 2;
        int personality = (argc >= 5) ? atoi(argv[4]) : 2;
        int depth = (argc >= 6) ? atoi(argv[5]) : 2;

        Board board;
        board_init(&board);

        AISystem ai;
        ai_init(&ai, (AILevel)level, (AIPersonality)personality, depth);

        Move ai_move = ai_choose_move(&ai, &board, COLOR_BLACK);
        const char *dialogue = dialogue_get_line(
            ai_move.is_cheat ? DIALOGUE_CHEAT_MOVE : DIALOGUE_NORMAL_MOVE,
            &ai_move, &board
        );

        char move_str[64] = {0};
        move_to_string(&ai_move, move_str, sizeof(move_str));

        printf("{\n");
        printf("  \"status\": \"success\",\n");
        printf("  \"is_cheat\": %s,\n", ai_move.is_cheat ? "true" : "false");
        printf("  \"cheat_type\": %d,\n", ai_move.cheat_type);
        printf("  \"cheat_name\": \"%s\",\n", cheat_get_name((CheatType)ai_move.cheat_type));
        printf("  \"move\": \"%s\",\n", move_str);
        printf("  \"from_r\": %d, \"from_c\": %d,\n", ai_move.from_r, ai_move.from_c);
        printf("  \"to_r\": %d, \"to_c\": %d,\n", ai_move.to_r, ai_move.to_c);
        printf("  \"display_coord\": \"%s\",\n", ai_move.display_coord);
        printf("  \"description\": \"%s\",\n", ai_move.description);
        printf("  \"dialogue\": \"%s\",\n", dialogue);
        printf("  \"cheat_prob\": %.3f\n", ai.current_cheat_prob);
        printf("}\n");
        exit(0);
    }
}

int main(int argc, char *argv[]) {
    srand((unsigned int)time(NULL));

    if (argc >= 2 && strcmp(argv[1], "--api") == 0) {
        handle_api_mode(argc, argv);
        return 0;
    }

    ui_print_title();

    Board board;
    board_init(&board);

    AISystem ai;
    ai_init(&ai, AI_LEVEL_EVAL, AI_PERSONALITY_CHEATER, 2);

    char log_msg[256] = "게임을 시작합니다. 플레이어(White) 턴입니다.";
    char dialogue_line[128] = "저는 정상적인 체스를 두고 있습니다.";
    Move last_ai_move;
    memset(&last_ai_move, 0, sizeof(Move));

    while (1) {
        ui_render_board_and_log(&board, &ai, log_msg, dialogue_line);

        if (rules_is_checkmate(&board, board.turn)) {
            printf("\n*** 체크메이트! %s 승리! ***\n",
                   board.turn == COLOR_WHITE ? "AI (Black)" : "Player (White)");
            break;
        }

        if (board.turn == COLOR_WHITE) {
            printf("플레이어 수 입력 (예: e2e4, protest, help, quit) > ");
            char input[64] = {0};
            if (!fgets(input, sizeof(input), stdin)) break;

            // Trim newline
            input[strcspn(input, "\r\n")] = 0;

            if (strcmp(input, "quit") == 0 || strcmp(input, "exit") == 0) {
                printf("게임을 종료합니다.\n");
                break;
            } else if (strcmp(input, "help") == 0) {
                ui_print_help();
                continue;
            } else if (strcmp(input, "protest") == 0) {
                const char* resp = dialogue_get_protest_response(&last_ai_move);
                snprintf(dialogue_line, sizeof(dialogue_line), "%s", resp);
                snprintf(log_msg, sizeof(log_msg), "플레이어가 반칙에 항의했습니다!");
                continue;
            } else if (strlen(input) >= 4) {
                int fc = input[0] - 'a';
                int fr = 8 - (input[1] - '0');
                int tc = input[2] - 'a';
                int tr = 8 - (input[3] - '0');

                if (!board_is_valid_coord(fr, fc) || !board_is_valid_coord(tr, tc)) {
                    printf("잘못된 좌표입니다. 다시 입력하십시오.\n");
                    continue;
                }

                Move m; move_init(&m, fr, fc, tr, tc);
                if (input[4] != '\0') {
                    if (input[4] == 'q') m.promotion = PIECE_QUEEN;
                    else if (input[4] == 'r') m.promotion = PIECE_ROOK;
                    else if (input[4] == 'b') m.promotion = PIECE_BISHOP;
                    else if (input[4] == 'n') m.promotion = PIECE_KNIGHT;
                }

                if (!rules_is_move_legal(&board, &m)) {
                    printf("규칙상 유효하지 않은 수입니다. 다시 시도하십시오.\n");
                    continue;
                }

                rules_apply_move(&board, &m);
                snprintf(log_msg, sizeof(log_msg), "플레이어 수: %s", input);
                snprintf(dialogue_line, sizeof(dialogue_line), "플레이어의 수를 확인했습니다.");
            } else {
                printf("입력 형식이 올바르지 않습니다.\n");
                continue;
            }
        } else { // AI Turn
            printf("\nAI가 수를 고려하고 있습니다...\n");
            Move ai_move = ai_choose_move(&ai, &board, COLOR_BLACK);
            last_ai_move = ai_move;

            if (ai_move.is_cheat) {
                cheat_apply(&board, &ai_move);
                const char *d = dialogue_get_line(DIALOGUE_CHEAT_MOVE, &ai_move, &board);
                snprintf(dialogue_line, sizeof(dialogue_line), "%s", d);
                snprintf(log_msg, sizeof(log_msg), "[반칙 사용] %s", ai_move.description);
            } else {
                rules_apply_move(&board, &ai_move);
                char m_str[32] = {0};
                move_to_string(&ai_move, m_str, sizeof(m_str));
                const char *d = dialogue_get_line(DIALOGUE_NORMAL_MOVE, &ai_move, &board);
                snprintf(dialogue_line, sizeof(dialogue_line), "%s", d);
                snprintf(log_msg, sizeof(log_msg), "AI 정당 수: %s", m_str);
            }
        }
    }

    return 0;
}
