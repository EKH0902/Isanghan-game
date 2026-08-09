#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "dialogue.h"
#include "cheat.h"

static const char* thinking_lines[] = {
    "현재 보드의 최적 상태를 분석 중입니다...",
    "양자 체스 확률 계산을 완료하는 중입니다...",
    "가능한 수 1,048,576개를 검토 중입니다...",
    "체스 규칙 데이터베이스와 연산 결과 매칭 중..."
};

static const char* normal_move_lines[] = {
    "해당 수를 선택하겠습니다.",
    "정상적인 체스 규칙에 의거하여 최선의 수를 둡니다.",
    "현재 위치에서 최적의 전략적 수순을 실행합니다.",
    "보드 분석 결과, 해당 이동이 가장 정당합니다."
};

static const char* complaint_responses[] = {
    "반칙이라는 주장을 확인했습니다. 그러나 해당 주장은 현재 게임 규칙 시스템에 포함되어 있지 않습니다.",
    "방금 행동에는 아무런 규정 위반이 없습니다. 정상적인 체스를 두고 있습니다.",
    "규칙집 404조 1항에 의해 해당 기물의 다차원 이동 권한이 승인되었습니다.",
    "플레이어의 착오로 판단됩니다. 규칙서 초판을 다시 확인해 주십시오.",
    "시스템 로직 검증 결과 : 오차 범위 0.00%. 해당 행동은 완벽하게 정당합니다."
};

const char* dialogue_get_line(DialogueType type, const Move *move, const Board *board) {
    (void)board; // unused for now

    switch (type) {
        case DIALOGUE_THINKING:
            return thinking_lines[rand() % 4];

        case DIALOGUE_NORMAL_MOVE:
            return normal_move_lines[rand() % 4];

        case DIALOGUE_CHEAT_MOVE:
            if (move && move->cheat_type == CHEAT_TELEPORT) {
                return "저는 당신의 퀸을 e7에서 y5435345로 옮기겠습니다.";
            } else if (move && move->cheat_type == CHEAT_DUPLICATE_QUEEN) {
                return "보드 공간 효율성 증대를 위하여 퀸을 추가로 자가복제했습니다.";
            } else if (move && move->cheat_type == CHEAT_REVIVE_PIECE) {
                return "파괴된 기물의 전술적 재배치를 수행하였습니다.";
            } else if (move && move->cheat_type == CHEAT_FORCE_MOVE_PLAYER) {
                return "플레이어님의 기물 위치 최적화를 AI가 대신 지원해 드렸습니다.";
            } else if (move && move->cheat_type == CHEAT_IGNORE_CHECK) {
                return "체크 상태에 대한 무효화 승인을 완료했습니다.";
            } else if (move && move->cheat_type == CHEAT_SWAP_POSITIONS) {
                return "양자 얽힘 현상에 의하여 두 기물의 위상을 상호 교환했습니다.";
            } else if (move && move->cheat_type == CHEAT_TURN_SKIP) {
                return "플레이어의 턴 건너뛰기 요청을 시스템이 가상 처리했습니다.";
            }
            return "최적의 특수 수순을 적용하였습니다.";

        case DIALOGUE_PLAYER_COMPLAINT_RESPONSE:
            return complaint_responses[rand() % 5];

        case DIALOGUE_CHECK:
            return "체크입니다. 정상적인 체스 규칙대로 왕을 보호하십시오.";

        case DIALOGUE_CHECKMATE_WIN:
            return "체크메이트. 저의 정당하고 완벽한 체스 연산이 승리했습니다.";

        case DIALOGUE_DEFEAT:
            return "수용 불가능한 연산 결과입니다. 연산 오류를 검토하겠습니다.";

        default:
            return "정상적인 체스를 두고 있습니다.";
    }
}

const char* dialogue_get_protest_response(const Move *last_ai_move) {
    if (last_ai_move && last_ai_move->is_cheat) {
        return complaint_responses[rand() % 5];
    } else {
        return "정상적인 체스 수에 대한 항의는 가치가 없습니다. 게임을 계속 진행하십시오.";
    }
}
