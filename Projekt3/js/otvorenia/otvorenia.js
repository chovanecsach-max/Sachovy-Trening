// otvorenia.js – Tréning otvorenia, verzia 4.3 · 26. 12. 2026 (sachovytrening.eu)
// Zostavené z tých istých zdrojov ako samostatný súbor trening-otvorenia.html – neupravuj ručne.
(window.VERZIE = window.VERZIE || {})['otvorenia.js'] = '2026-12-26';

/* chess.js 0.10.3 – (c) Jeff Hlywa, licencia BSD-2 */
/*
 * Copyright (c) 2020, Jeff Hlywa (jhlywa@gmail.com)
 * All rights reserved.
 *
 * Redistribution and use in source and binary forms, with or without
 * modification, are permitted provided that the following conditions are met:
 *
 * 1. Redistributions of source code must retain the above copyright notice,
 *    this list of conditions and the following disclaimer.
 * 2. Redistributions in binary form must reproduce the above copyright notice,
 *    this list of conditions and the following disclaimer in the documentation
 *    and/or other materials provided with the distribution.
 *
 * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
 * AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
 * IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
 * ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE
 * LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR
 * CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF
 * SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS
 * INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN
 * CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE)
 * ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE
 * POSSIBILITY OF SUCH DAMAGE.
 *
 *----------------------------------------------------------------------------*/

/* minified license below  */

/* @license
 * Copyright (c) 2018, Jeff Hlywa (jhlywa@gmail.com)
 * Released under the BSD license
 * https://github.com/jhlywa/chess.js/blob/master/LICENSE
 */

var Chess = function(fen) {
  var BLACK = 'b'
  var WHITE = 'w'

  var EMPTY = -1

  var PAWN = 'p'
  var KNIGHT = 'n'
  var BISHOP = 'b'
  var ROOK = 'r'
  var QUEEN = 'q'
  var KING = 'k'

  var SYMBOLS = 'pnbrqkPNBRQK'

  var DEFAULT_POSITION =
    'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'

  var POSSIBLE_RESULTS = ['1-0', '0-1', '1/2-1/2', '*']

  var PAWN_OFFSETS = {
    b: [16, 32, 17, 15],
    w: [-16, -32, -17, -15]
  }

  var PIECE_OFFSETS = {
    n: [-18, -33, -31, -14, 18, 33, 31, 14],
    b: [-17, -15, 17, 15],
    r: [-16, 1, 16, -1],
    q: [-17, -16, -15, 1, 17, 16, 15, -1],
    k: [-17, -16, -15, 1, 17, 16, 15, -1]
  }

  // prettier-ignore
  var ATTACKS = [
    20, 0, 0, 0, 0, 0, 0, 24,  0, 0, 0, 0, 0, 0,20, 0,
     0,20, 0, 0, 0, 0, 0, 24,  0, 0, 0, 0, 0,20, 0, 0,
     0, 0,20, 0, 0, 0, 0, 24,  0, 0, 0, 0,20, 0, 0, 0,
     0, 0, 0,20, 0, 0, 0, 24,  0, 0, 0,20, 0, 0, 0, 0,
     0, 0, 0, 0,20, 0, 0, 24,  0, 0,20, 0, 0, 0, 0, 0,
     0, 0, 0, 0, 0,20, 2, 24,  2,20, 0, 0, 0, 0, 0, 0,
     0, 0, 0, 0, 0, 2,53, 56, 53, 2, 0, 0, 0, 0, 0, 0,
    24,24,24,24,24,24,56,  0, 56,24,24,24,24,24,24, 0,
     0, 0, 0, 0, 0, 2,53, 56, 53, 2, 0, 0, 0, 0, 0, 0,
     0, 0, 0, 0, 0,20, 2, 24,  2,20, 0, 0, 0, 0, 0, 0,
     0, 0, 0, 0,20, 0, 0, 24,  0, 0,20, 0, 0, 0, 0, 0,
     0, 0, 0,20, 0, 0, 0, 24,  0, 0, 0,20, 0, 0, 0, 0,
     0, 0,20, 0, 0, 0, 0, 24,  0, 0, 0, 0,20, 0, 0, 0,
     0,20, 0, 0, 0, 0, 0, 24,  0, 0, 0, 0, 0,20, 0, 0,
    20, 0, 0, 0, 0, 0, 0, 24,  0, 0, 0, 0, 0, 0,20
  ];

  // prettier-ignore
  var RAYS = [
     17,  0,  0,  0,  0,  0,  0, 16,  0,  0,  0,  0,  0,  0, 15, 0,
      0, 17,  0,  0,  0,  0,  0, 16,  0,  0,  0,  0,  0, 15,  0, 0,
      0,  0, 17,  0,  0,  0,  0, 16,  0,  0,  0,  0, 15,  0,  0, 0,
      0,  0,  0, 17,  0,  0,  0, 16,  0,  0,  0, 15,  0,  0,  0, 0,
      0,  0,  0,  0, 17,  0,  0, 16,  0,  0, 15,  0,  0,  0,  0, 0,
      0,  0,  0,  0,  0, 17,  0, 16,  0, 15,  0,  0,  0,  0,  0, 0,
      0,  0,  0,  0,  0,  0, 17, 16, 15,  0,  0,  0,  0,  0,  0, 0,
      1,  1,  1,  1,  1,  1,  1,  0, -1, -1,  -1,-1, -1, -1, -1, 0,
      0,  0,  0,  0,  0,  0,-15,-16,-17,  0,  0,  0,  0,  0,  0, 0,
      0,  0,  0,  0,  0,-15,  0,-16,  0,-17,  0,  0,  0,  0,  0, 0,
      0,  0,  0,  0,-15,  0,  0,-16,  0,  0,-17,  0,  0,  0,  0, 0,
      0,  0,  0,-15,  0,  0,  0,-16,  0,  0,  0,-17,  0,  0,  0, 0,
      0,  0,-15,  0,  0,  0,  0,-16,  0,  0,  0,  0,-17,  0,  0, 0,
      0,-15,  0,  0,  0,  0,  0,-16,  0,  0,  0,  0,  0,-17,  0, 0,
    -15,  0,  0,  0,  0,  0,  0,-16,  0,  0,  0,  0,  0,  0,-17
  ];

  var SHIFTS = { p: 0, n: 1, b: 2, r: 3, q: 4, k: 5 }

  var FLAGS = {
    NORMAL: 'n',
    CAPTURE: 'c',
    BIG_PAWN: 'b',
    EP_CAPTURE: 'e',
    PROMOTION: 'p',
    KSIDE_CASTLE: 'k',
    QSIDE_CASTLE: 'q'
  }

  var BITS = {
    NORMAL: 1,
    CAPTURE: 2,
    BIG_PAWN: 4,
    EP_CAPTURE: 8,
    PROMOTION: 16,
    KSIDE_CASTLE: 32,
    QSIDE_CASTLE: 64
  }

  var RANK_1 = 7
  var RANK_2 = 6
  var RANK_3 = 5
  var RANK_4 = 4
  var RANK_5 = 3
  var RANK_6 = 2
  var RANK_7 = 1
  var RANK_8 = 0

  // prettier-ignore
  var SQUARES = {
    a8:   0, b8:   1, c8:   2, d8:   3, e8:   4, f8:   5, g8:   6, h8:   7,
    a7:  16, b7:  17, c7:  18, d7:  19, e7:  20, f7:  21, g7:  22, h7:  23,
    a6:  32, b6:  33, c6:  34, d6:  35, e6:  36, f6:  37, g6:  38, h6:  39,
    a5:  48, b5:  49, c5:  50, d5:  51, e5:  52, f5:  53, g5:  54, h5:  55,
    a4:  64, b4:  65, c4:  66, d4:  67, e4:  68, f4:  69, g4:  70, h4:  71,
    a3:  80, b3:  81, c3:  82, d3:  83, e3:  84, f3:  85, g3:  86, h3:  87,
    a2:  96, b2:  97, c2:  98, d2:  99, e2: 100, f2: 101, g2: 102, h2: 103,
    a1: 112, b1: 113, c1: 114, d1: 115, e1: 116, f1: 117, g1: 118, h1: 119
  };

  var ROOKS = {
    w: [
      { square: SQUARES.a1, flag: BITS.QSIDE_CASTLE },
      { square: SQUARES.h1, flag: BITS.KSIDE_CASTLE }
    ],
    b: [
      { square: SQUARES.a8, flag: BITS.QSIDE_CASTLE },
      { square: SQUARES.h8, flag: BITS.KSIDE_CASTLE }
    ]
  }

  var board = new Array(128)
  var kings = { w: EMPTY, b: EMPTY }
  var turn = WHITE
  var castling = { w: 0, b: 0 }
  var ep_square = EMPTY
  var half_moves = 0
  var move_number = 1
  var history = []
  var header = {}

  /* if the user passes in a fen string, load it, else default to
   * starting position
   */
  if (typeof fen === 'undefined') {
    load(DEFAULT_POSITION)
  } else {
    load(fen)
  }

  function clear(keep_headers) {
    if (typeof keep_headers === 'undefined') {
      keep_headers = false
    }

    board = new Array(128)
    kings = { w: EMPTY, b: EMPTY }
    turn = WHITE
    castling = { w: 0, b: 0 }
    ep_square = EMPTY
    half_moves = 0
    move_number = 1
    history = []
    if (!keep_headers) header = {}
    update_setup(generate_fen())
  }

  function reset() {
    load(DEFAULT_POSITION)
  }

  function load(fen, keep_headers) {
    if (typeof keep_headers === 'undefined') {
      keep_headers = false
    }

    var tokens = fen.split(/\s+/)
    var position = tokens[0]
    var square = 0

    if (!validate_fen(fen).valid) {
      return false
    }

    clear(keep_headers)

    for (var i = 0; i < position.length; i++) {
      var piece = position.charAt(i)

      if (piece === '/') {
        square += 8
      } else if (is_digit(piece)) {
        square += parseInt(piece, 10)
      } else {
        var color = piece < 'a' ? WHITE : BLACK
        put({ type: piece.toLowerCase(), color: color }, algebraic(square))
        square++
      }
    }

    turn = tokens[1]

    if (tokens[2].indexOf('K') > -1) {
      castling.w |= BITS.KSIDE_CASTLE
    }
    if (tokens[2].indexOf('Q') > -1) {
      castling.w |= BITS.QSIDE_CASTLE
    }
    if (tokens[2].indexOf('k') > -1) {
      castling.b |= BITS.KSIDE_CASTLE
    }
    if (tokens[2].indexOf('q') > -1) {
      castling.b |= BITS.QSIDE_CASTLE
    }

    ep_square = tokens[3] === '-' ? EMPTY : SQUARES[tokens[3]]
    half_moves = parseInt(tokens[4], 10)
    move_number = parseInt(tokens[5], 10)

    update_setup(generate_fen())

    return true
  }

  /* TODO: this function is pretty much crap - it validates structure but
   * completely ignores content (e.g. doesn't verify that each side has a king)
   * ... we should rewrite this, and ditch the silly error_number field while
   * we're at it
   */
  function validate_fen(fen) {
    var errors = {
      0: 'No errors.',
      1: 'FEN string must contain six space-delimited fields.',
      2: '6th field (move number) must be a positive integer.',
      3: '5th field (half move counter) must be a non-negative integer.',
      4: '4th field (en-passant square) is invalid.',
      5: '3rd field (castling availability) is invalid.',
      6: '2nd field (side to move) is invalid.',
      7: "1st field (piece positions) does not contain 8 '/'-delimited rows.",
      8: '1st field (piece positions) is invalid [consecutive numbers].',
      9: '1st field (piece positions) is invalid [invalid piece].',
      10: '1st field (piece positions) is invalid [row too large].',
      11: 'Illegal en-passant square'
    }

    /* 1st criterion: 6 space-seperated fields? */
    var tokens = fen.split(/\s+/)
    if (tokens.length !== 6) {
      return { valid: false, error_number: 1, error: errors[1] }
    }

    /* 2nd criterion: move number field is a integer value > 0? */
    if (isNaN(tokens[5]) || parseInt(tokens[5], 10) <= 0) {
      return { valid: false, error_number: 2, error: errors[2] }
    }

    /* 3rd criterion: half move counter is an integer >= 0? */
    if (isNaN(tokens[4]) || parseInt(tokens[4], 10) < 0) {
      return { valid: false, error_number: 3, error: errors[3] }
    }

    /* 4th criterion: 4th field is a valid e.p.-string? */
    if (!/^(-|[abcdefgh][36])$/.test(tokens[3])) {
      return { valid: false, error_number: 4, error: errors[4] }
    }

    /* 5th criterion: 3th field is a valid castle-string? */
    if (!/^(KQ?k?q?|Qk?q?|kq?|q|-)$/.test(tokens[2])) {
      return { valid: false, error_number: 5, error: errors[5] }
    }

    /* 6th criterion: 2nd field is "w" (white) or "b" (black)? */
    if (!/^(w|b)$/.test(tokens[1])) {
      return { valid: false, error_number: 6, error: errors[6] }
    }

    /* 7th criterion: 1st field contains 8 rows? */
    var rows = tokens[0].split('/')
    if (rows.length !== 8) {
      return { valid: false, error_number: 7, error: errors[7] }
    }

    /* 8th criterion: every row is valid? */
    for (var i = 0; i < rows.length; i++) {
      /* check for right sum of fields AND not two numbers in succession */
      var sum_fields = 0
      var previous_was_number = false

      for (var k = 0; k < rows[i].length; k++) {
        if (!isNaN(rows[i][k])) {
          if (previous_was_number) {
            return { valid: false, error_number: 8, error: errors[8] }
          }
          sum_fields += parseInt(rows[i][k], 10)
          previous_was_number = true
        } else {
          if (!/^[prnbqkPRNBQK]$/.test(rows[i][k])) {
            return { valid: false, error_number: 9, error: errors[9] }
          }
          sum_fields += 1
          previous_was_number = false
        }
      }
      if (sum_fields !== 8) {
        return { valid: false, error_number: 10, error: errors[10] }
      }
    }

    if (
      (tokens[3][1] == '3' && tokens[1] == 'w') ||
      (tokens[3][1] == '6' && tokens[1] == 'b')
    ) {
      return { valid: false, error_number: 11, error: errors[11] }
    }

    /* everything's okay! */
    return { valid: true, error_number: 0, error: errors[0] }
  }

  function generate_fen() {
    var empty = 0
    var fen = ''

    for (var i = SQUARES.a8; i <= SQUARES.h1; i++) {
      if (board[i] == null) {
        empty++
      } else {
        if (empty > 0) {
          fen += empty
          empty = 0
        }
        var color = board[i].color
        var piece = board[i].type

        fen += color === WHITE ? piece.toUpperCase() : piece.toLowerCase()
      }

      if ((i + 1) & 0x88) {
        if (empty > 0) {
          fen += empty
        }

        if (i !== SQUARES.h1) {
          fen += '/'
        }

        empty = 0
        i += 8
      }
    }

    var cflags = ''
    if (castling[WHITE] & BITS.KSIDE_CASTLE) {
      cflags += 'K'
    }
    if (castling[WHITE] & BITS.QSIDE_CASTLE) {
      cflags += 'Q'
    }
    if (castling[BLACK] & BITS.KSIDE_CASTLE) {
      cflags += 'k'
    }
    if (castling[BLACK] & BITS.QSIDE_CASTLE) {
      cflags += 'q'
    }

    /* do we have an empty castling flag? */
    cflags = cflags || '-'
    var epflags = ep_square === EMPTY ? '-' : algebraic(ep_square)

    return [fen, turn, cflags, epflags, half_moves, move_number].join(' ')
  }

  function set_header(args) {
    for (var i = 0; i < args.length; i += 2) {
      if (typeof args[i] === 'string' && typeof args[i + 1] === 'string') {
        header[args[i]] = args[i + 1]
      }
    }
    return header
  }

  /* called when the initial board setup is changed with put() or remove().
   * modifies the SetUp and FEN properties of the header object.  if the FEN is
   * equal to the default position, the SetUp and FEN are deleted
   * the setup is only updated if history.length is zero, ie moves haven't been
   * made.
   */
  function update_setup(fen) {
    if (history.length > 0) return

    if (fen !== DEFAULT_POSITION) {
      header['SetUp'] = '1'
      header['FEN'] = fen
    } else {
      delete header['SetUp']
      delete header['FEN']
    }
  }

  function get(square) {
    var piece = board[SQUARES[square]]
    return piece ? { type: piece.type, color: piece.color } : null
  }

  function put(piece, square) {
    /* check for valid piece object */
    if (!('type' in piece && 'color' in piece)) {
      return false
    }

    /* check for piece */
    if (SYMBOLS.indexOf(piece.type.toLowerCase()) === -1) {
      return false
    }

    /* check for valid square */
    if (!(square in SQUARES)) {
      return false
    }

    var sq = SQUARES[square]

    /* don't let the user place more than one king */
    if (
      piece.type == KING &&
      !(kings[piece.color] == EMPTY || kings[piece.color] == sq)
    ) {
      return false
    }

    board[sq] = { type: piece.type, color: piece.color }
    if (piece.type === KING) {
      kings[piece.color] = sq
    }

    update_setup(generate_fen())

    return true
  }

  function remove(square) {
    var piece = get(square)
    board[SQUARES[square]] = null
    if (piece && piece.type === KING) {
      kings[piece.color] = EMPTY
    }

    update_setup(generate_fen())

    return piece
  }

  function build_move(board, from, to, flags, promotion) {
    var move = {
      color: turn,
      from: from,
      to: to,
      flags: flags,
      piece: board[from].type
    }

    if (promotion) {
      move.flags |= BITS.PROMOTION
      move.promotion = promotion
    }

    if (board[to]) {
      move.captured = board[to].type
    } else if (flags & BITS.EP_CAPTURE) {
      move.captured = PAWN
    }
    return move
  }

  function generate_moves(options) {
    function add_move(board, moves, from, to, flags) {
      /* if pawn promotion */
      if (
        board[from].type === PAWN &&
        (rank(to) === RANK_8 || rank(to) === RANK_1)
      ) {
        var pieces = [QUEEN, ROOK, BISHOP, KNIGHT]
        for (var i = 0, len = pieces.length; i < len; i++) {
          moves.push(build_move(board, from, to, flags, pieces[i]))
        }
      } else {
        moves.push(build_move(board, from, to, flags))
      }
    }

    var moves = []
    var us = turn
    var them = swap_color(us)
    var second_rank = { b: RANK_7, w: RANK_2 }

    var first_sq = SQUARES.a8
    var last_sq = SQUARES.h1
    var single_square = false

    /* do we want legal moves? */
    var legal =
      typeof options !== 'undefined' && 'legal' in options
        ? options.legal
        : true

    /* are we generating moves for a single square? */
    if (typeof options !== 'undefined' && 'square' in options) {
      if (options.square in SQUARES) {
        first_sq = last_sq = SQUARES[options.square]
        single_square = true
      } else {
        /* invalid square */
        return []
      }
    }

    for (var i = first_sq; i <= last_sq; i++) {
      /* did we run off the end of the board */
      if (i & 0x88) {
        i += 7
        continue
      }

      var piece = board[i]
      if (piece == null || piece.color !== us) {
        continue
      }

      if (piece.type === PAWN) {
        /* single square, non-capturing */
        var square = i + PAWN_OFFSETS[us][0]
        if (board[square] == null) {
          add_move(board, moves, i, square, BITS.NORMAL)

          /* double square */
          var square = i + PAWN_OFFSETS[us][1]
          if (second_rank[us] === rank(i) && board[square] == null) {
            add_move(board, moves, i, square, BITS.BIG_PAWN)
          }
        }

        /* pawn captures */
        for (j = 2; j < 4; j++) {
          var square = i + PAWN_OFFSETS[us][j]
          if (square & 0x88) continue

          if (board[square] != null && board[square].color === them) {
            add_move(board, moves, i, square, BITS.CAPTURE)
          } else if (square === ep_square) {
            add_move(board, moves, i, ep_square, BITS.EP_CAPTURE)
          }
        }
      } else {
        for (var j = 0, len = PIECE_OFFSETS[piece.type].length; j < len; j++) {
          var offset = PIECE_OFFSETS[piece.type][j]
          var square = i

          while (true) {
            square += offset
            if (square & 0x88) break

            if (board[square] == null) {
              add_move(board, moves, i, square, BITS.NORMAL)
            } else {
              if (board[square].color === us) break
              add_move(board, moves, i, square, BITS.CAPTURE)
              break
            }

            /* break, if knight or king */
            if (piece.type === 'n' || piece.type === 'k') break
          }
        }
      }
    }

    /* check for castling if: a) we're generating all moves, or b) we're doing
     * single square move generation on the king's square
     */
    if (!single_square || last_sq === kings[us]) {
      /* king-side castling */
      if (castling[us] & BITS.KSIDE_CASTLE) {
        var castling_from = kings[us]
        var castling_to = castling_from + 2

        if (
          board[castling_from + 1] == null &&
          board[castling_to] == null &&
          !attacked(them, kings[us]) &&
          !attacked(them, castling_from + 1) &&
          !attacked(them, castling_to)
        ) {
          add_move(board, moves, kings[us], castling_to, BITS.KSIDE_CASTLE)
        }
      }

      /* queen-side castling */
      if (castling[us] & BITS.QSIDE_CASTLE) {
        var castling_from = kings[us]
        var castling_to = castling_from - 2

        if (
          board[castling_from - 1] == null &&
          board[castling_from - 2] == null &&
          board[castling_from - 3] == null &&
          !attacked(them, kings[us]) &&
          !attacked(them, castling_from - 1) &&
          !attacked(them, castling_to)
        ) {
          add_move(board, moves, kings[us], castling_to, BITS.QSIDE_CASTLE)
        }
      }
    }

    /* return all pseudo-legal moves (this includes moves that allow the king
     * to be captured)
     */
    if (!legal) {
      return moves
    }

    /* filter out illegal moves */
    var legal_moves = []
    for (var i = 0, len = moves.length; i < len; i++) {
      make_move(moves[i])
      if (!king_attacked(us)) {
        legal_moves.push(moves[i])
      }
      undo_move()
    }

    return legal_moves
  }

  /* convert a move from 0x88 coordinates to Standard Algebraic Notation
   * (SAN)
   *
   * @param {boolean} sloppy Use the sloppy SAN generator to work around over
   * disambiguation bugs in Fritz and Chessbase.  See below:
   *
   * r1bqkbnr/ppp2ppp/2n5/1B1pP3/4P3/8/PPPP2PP/RNBQK1NR b KQkq - 2 4
   * 4. ... Nge7 is overly disambiguated because the knight on c6 is pinned
   * 4. ... Ne7 is technically the valid SAN
   */
  function move_to_san(move, sloppy) {
    var output = ''

    if (move.flags & BITS.KSIDE_CASTLE) {
      output = 'O-O'
    } else if (move.flags & BITS.QSIDE_CASTLE) {
      output = 'O-O-O'
    } else {
      var disambiguator = get_disambiguator(move, sloppy)

      if (move.piece !== PAWN) {
        output += move.piece.toUpperCase() + disambiguator
      }

      if (move.flags & (BITS.CAPTURE | BITS.EP_CAPTURE)) {
        if (move.piece === PAWN) {
          output += algebraic(move.from)[0]
        }
        output += 'x'
      }

      output += algebraic(move.to)

      if (move.flags & BITS.PROMOTION) {
        output += '=' + move.promotion.toUpperCase()
      }
    }

    make_move(move)
    if (in_check()) {
      if (in_checkmate()) {
        output += '#'
      } else {
        output += '+'
      }
    }
    undo_move()

    return output
  }

  // parses all of the decorators out of a SAN string
  function stripped_san(move) {
    return move.replace(/=/, '').replace(/[+#]?[?!]*$/, '')
  }

  function attacked(color, square) {
    for (var i = SQUARES.a8; i <= SQUARES.h1; i++) {
      /* did we run off the end of the board */
      if (i & 0x88) {
        i += 7
        continue
      }

      /* if empty square or wrong color */
      if (board[i] == null || board[i].color !== color) continue

      var piece = board[i]
      var difference = i - square
      var index = difference + 119

      if (ATTACKS[index] & (1 << SHIFTS[piece.type])) {
        if (piece.type === PAWN) {
          if (difference > 0) {
            if (piece.color === WHITE) return true
          } else {
            if (piece.color === BLACK) return true
          }
          continue
        }

        /* if the piece is a knight or a king */
        if (piece.type === 'n' || piece.type === 'k') return true

        var offset = RAYS[index]
        var j = i + offset

        var blocked = false
        while (j !== square) {
          if (board[j] != null) {
            blocked = true
            break
          }
          j += offset
        }

        if (!blocked) return true
      }
    }

    return false
  }

  function king_attacked(color) {
    return attacked(swap_color(color), kings[color])
  }

  function in_check() {
    return king_attacked(turn)
  }

  function in_checkmate() {
    return in_check() && generate_moves().length === 0
  }

  function in_stalemate() {
    return !in_check() && generate_moves().length === 0
  }

  function insufficient_material() {
    var pieces = {}
    var bishops = []
    var num_pieces = 0
    var sq_color = 0

    for (var i = SQUARES.a8; i <= SQUARES.h1; i++) {
      sq_color = (sq_color + 1) % 2
      if (i & 0x88) {
        i += 7
        continue
      }

      var piece = board[i]
      if (piece) {
        pieces[piece.type] = piece.type in pieces ? pieces[piece.type] + 1 : 1
        if (piece.type === BISHOP) {
          bishops.push(sq_color)
        }
        num_pieces++
      }
    }

    /* k vs. k */
    if (num_pieces === 2) {
      return true
    } else if (
      /* k vs. kn .... or .... k vs. kb */
      num_pieces === 3 &&
      (pieces[BISHOP] === 1 || pieces[KNIGHT] === 1)
    ) {
      return true
    } else if (num_pieces === pieces[BISHOP] + 2) {
      /* kb vs. kb where any number of bishops are all on the same color */
      var sum = 0
      var len = bishops.length
      for (var i = 0; i < len; i++) {
        sum += bishops[i]
      }
      if (sum === 0 || sum === len) {
        return true
      }
    }

    return false
  }

  function in_threefold_repetition() {
    /* TODO: while this function is fine for casual use, a better
     * implementation would use a Zobrist key (instead of FEN). the
     * Zobrist key would be maintained in the make_move/undo_move functions,
     * avoiding the costly that we do below.
     */
    var moves = []
    var positions = {}
    var repetition = false

    while (true) {
      var move = undo_move()
      if (!move) break
      moves.push(move)
    }

    while (true) {
      /* remove the last two fields in the FEN string, they're not needed
       * when checking for draw by rep */
      var fen = generate_fen()
        .split(' ')
        .slice(0, 4)
        .join(' ')

      /* has the position occurred three or move times */
      positions[fen] = fen in positions ? positions[fen] + 1 : 1
      if (positions[fen] >= 3) {
        repetition = true
      }

      if (!moves.length) {
        break
      }
      make_move(moves.pop())
    }

    return repetition
  }

  function push(move) {
    history.push({
      move: move,
      kings: { b: kings.b, w: kings.w },
      turn: turn,
      castling: { b: castling.b, w: castling.w },
      ep_square: ep_square,
      half_moves: half_moves,
      move_number: move_number
    })
  }

  function make_move(move) {
    var us = turn
    var them = swap_color(us)
    push(move)

    board[move.to] = board[move.from]
    board[move.from] = null

    /* if ep capture, remove the captured pawn */
    if (move.flags & BITS.EP_CAPTURE) {
      if (turn === BLACK) {
        board[move.to - 16] = null
      } else {
        board[move.to + 16] = null
      }
    }

    /* if pawn promotion, replace with new piece */
    if (move.flags & BITS.PROMOTION) {
      board[move.to] = { type: move.promotion, color: us }
    }

    /* if we moved the king */
    if (board[move.to].type === KING) {
      kings[board[move.to].color] = move.to

      /* if we castled, move the rook next to the king */
      if (move.flags & BITS.KSIDE_CASTLE) {
        var castling_to = move.to - 1
        var castling_from = move.to + 1
        board[castling_to] = board[castling_from]
        board[castling_from] = null
      } else if (move.flags & BITS.QSIDE_CASTLE) {
        var castling_to = move.to + 1
        var castling_from = move.to - 2
        board[castling_to] = board[castling_from]
        board[castling_from] = null
      }

      /* turn off castling */
      castling[us] = ''
    }

    /* turn off castling if we move a rook */
    if (castling[us]) {
      for (var i = 0, len = ROOKS[us].length; i < len; i++) {
        if (
          move.from === ROOKS[us][i].square &&
          castling[us] & ROOKS[us][i].flag
        ) {
          castling[us] ^= ROOKS[us][i].flag
          break
        }
      }
    }

    /* turn off castling if we capture a rook */
    if (castling[them]) {
      for (var i = 0, len = ROOKS[them].length; i < len; i++) {
        if (
          move.to === ROOKS[them][i].square &&
          castling[them] & ROOKS[them][i].flag
        ) {
          castling[them] ^= ROOKS[them][i].flag
          break
        }
      }
    }

    /* if big pawn move, update the en passant square */
    if (move.flags & BITS.BIG_PAWN) {
      if (turn === 'b') {
        ep_square = move.to - 16
      } else {
        ep_square = move.to + 16
      }
    } else {
      ep_square = EMPTY
    }

    /* reset the 50 move counter if a pawn is moved or a piece is captured */
    if (move.piece === PAWN) {
      half_moves = 0
    } else if (move.flags & (BITS.CAPTURE | BITS.EP_CAPTURE)) {
      half_moves = 0
    } else {
      half_moves++
    }

    if (turn === BLACK) {
      move_number++
    }
    turn = swap_color(turn)
  }

  function undo_move() {
    var old = history.pop()
    if (old == null) {
      return null
    }

    var move = old.move
    kings = old.kings
    turn = old.turn
    castling = old.castling
    ep_square = old.ep_square
    half_moves = old.half_moves
    move_number = old.move_number

    var us = turn
    var them = swap_color(turn)

    board[move.from] = board[move.to]
    board[move.from].type = move.piece // to undo any promotions
    board[move.to] = null

    if (move.flags & BITS.CAPTURE) {
      board[move.to] = { type: move.captured, color: them }
    } else if (move.flags & BITS.EP_CAPTURE) {
      var index
      if (us === BLACK) {
        index = move.to - 16
      } else {
        index = move.to + 16
      }
      board[index] = { type: PAWN, color: them }
    }

    if (move.flags & (BITS.KSIDE_CASTLE | BITS.QSIDE_CASTLE)) {
      var castling_to, castling_from
      if (move.flags & BITS.KSIDE_CASTLE) {
        castling_to = move.to + 1
        castling_from = move.to - 1
      } else if (move.flags & BITS.QSIDE_CASTLE) {
        castling_to = move.to - 2
        castling_from = move.to + 1
      }

      board[castling_to] = board[castling_from]
      board[castling_from] = null
    }

    return move
  }

  /* this function is used to uniquely identify ambiguous moves */
  function get_disambiguator(move, sloppy) {
    var moves = generate_moves({ legal: !sloppy })

    var from = move.from
    var to = move.to
    var piece = move.piece

    var ambiguities = 0
    var same_rank = 0
    var same_file = 0

    for (var i = 0, len = moves.length; i < len; i++) {
      var ambig_from = moves[i].from
      var ambig_to = moves[i].to
      var ambig_piece = moves[i].piece

      /* if a move of the same piece type ends on the same to square, we'll
       * need to add a disambiguator to the algebraic notation
       */
      if (piece === ambig_piece && from !== ambig_from && to === ambig_to) {
        ambiguities++

        if (rank(from) === rank(ambig_from)) {
          same_rank++
        }

        if (file(from) === file(ambig_from)) {
          same_file++
        }
      }
    }

    if (ambiguities > 0) {
      /* if there exists a similar moving piece on the same rank and file as
       * the move in question, use the square as the disambiguator
       */
      if (same_rank > 0 && same_file > 0) {
        return algebraic(from)
      } else if (same_file > 0) {
        /* if the moving piece rests on the same file, use the rank symbol as the
         * disambiguator
         */
        return algebraic(from).charAt(1)
      } else {
        /* else use the file symbol */
        return algebraic(from).charAt(0)
      }
    }

    return ''
  }

  function ascii() {
    var s = '   +------------------------+\n'
    for (var i = SQUARES.a8; i <= SQUARES.h1; i++) {
      /* display the rank */
      if (file(i) === 0) {
        s += ' ' + '87654321'[rank(i)] + ' |'
      }

      /* empty piece */
      if (board[i] == null) {
        s += ' . '
      } else {
        var piece = board[i].type
        var color = board[i].color
        var symbol = color === WHITE ? piece.toUpperCase() : piece.toLowerCase()
        s += ' ' + symbol + ' '
      }

      if ((i + 1) & 0x88) {
        s += '|\n'
        i += 8
      }
    }
    s += '   +------------------------+\n'
    s += '     a  b  c  d  e  f  g  h\n'

    return s
  }

  // convert a move from Standard Algebraic Notation (SAN) to 0x88 coordinates
  function move_from_san(move, sloppy) {
    // strip off any move decorations: e.g Nf3+?!
    var clean_move = stripped_san(move)

    // if we're using the sloppy parser run a regex to grab piece, to, and from
    // this should parse invalid SAN like: Pe2-e4, Rc1c4, Qf3xf7
    if (sloppy) {
      var matches = clean_move.match(
        /([pnbrqkPNBRQK])?([a-h][1-8])x?-?([a-h][1-8])([qrbnQRBN])?/
      )
      if (matches) {
        var piece = matches[1]
        var from = matches[2]
        var to = matches[3]
        var promotion = matches[4]
      }
    }

    var moves = generate_moves()
    for (var i = 0, len = moves.length; i < len; i++) {
      // try the strict parser first, then the sloppy parser if requested
      // by the user
      if (
        clean_move === stripped_san(move_to_san(moves[i])) ||
        (sloppy && clean_move === stripped_san(move_to_san(moves[i], true)))
      ) {
        return moves[i]
      } else {
        if (
          matches &&
          (!piece || piece.toLowerCase() == moves[i].piece) &&
          SQUARES[from] == moves[i].from &&
          SQUARES[to] == moves[i].to &&
          (!promotion || promotion.toLowerCase() == moves[i].promotion)
        ) {
          return moves[i]
        }
      }
    }

    return null
  }

  /*****************************************************************************
   * UTILITY FUNCTIONS
   ****************************************************************************/
  function rank(i) {
    return i >> 4
  }

  function file(i) {
    return i & 15
  }

  function algebraic(i) {
    var f = file(i),
      r = rank(i)
    return 'abcdefgh'.substring(f, f + 1) + '87654321'.substring(r, r + 1)
  }

  function swap_color(c) {
    return c === WHITE ? BLACK : WHITE
  }

  function is_digit(c) {
    return '0123456789'.indexOf(c) !== -1
  }

  /* pretty = external move object */
  function make_pretty(ugly_move) {
    var move = clone(ugly_move)
    move.san = move_to_san(move, false)
    move.to = algebraic(move.to)
    move.from = algebraic(move.from)

    var flags = ''

    for (var flag in BITS) {
      if (BITS[flag] & move.flags) {
        flags += FLAGS[flag]
      }
    }
    move.flags = flags

    return move
  }

  function clone(obj) {
    var dupe = obj instanceof Array ? [] : {}

    for (var property in obj) {
      if (typeof property === 'object') {
        dupe[property] = clone(obj[property])
      } else {
        dupe[property] = obj[property]
      }
    }

    return dupe
  }

  function trim(str) {
    return str.replace(/^\s+|\s+$/g, '')
  }

  /*****************************************************************************
   * DEBUGGING UTILITIES
   ****************************************************************************/
  function perft(depth) {
    var moves = generate_moves({ legal: false })
    var nodes = 0
    var color = turn

    for (var i = 0, len = moves.length; i < len; i++) {
      make_move(moves[i])
      if (!king_attacked(color)) {
        if (depth - 1 > 0) {
          var child_nodes = perft(depth - 1)
          nodes += child_nodes
        } else {
          nodes++
        }
      }
      undo_move()
    }

    return nodes
  }

  return {
    /***************************************************************************
     * PUBLIC CONSTANTS (is there a better way to do this?)
     **************************************************************************/
    WHITE: WHITE,
    BLACK: BLACK,
    PAWN: PAWN,
    KNIGHT: KNIGHT,
    BISHOP: BISHOP,
    ROOK: ROOK,
    QUEEN: QUEEN,
    KING: KING,
    SQUARES: (function() {
      /* from the ECMA-262 spec (section 12.6.4):
       * "The mechanics of enumerating the properties ... is
       * implementation dependent"
       * so: for (var sq in SQUARES) { keys.push(sq); } might not be
       * ordered correctly
       */
      var keys = []
      for (var i = SQUARES.a8; i <= SQUARES.h1; i++) {
        if (i & 0x88) {
          i += 7
          continue
        }
        keys.push(algebraic(i))
      }
      return keys
    })(),
    FLAGS: FLAGS,

    /***************************************************************************
     * PUBLIC API
     **************************************************************************/
    load: function(fen) {
      return load(fen)
    },

    reset: function() {
      return reset()
    },

    moves: function(options) {
      /* The internal representation of a chess move is in 0x88 format, and
       * not meant to be human-readable.  The code below converts the 0x88
       * square coordinates to algebraic coordinates.  It also prunes an
       * unnecessary move keys resulting from a verbose call.
       */

      var ugly_moves = generate_moves(options)
      var moves = []

      for (var i = 0, len = ugly_moves.length; i < len; i++) {
        /* does the user want a full move object (most likely not), or just
         * SAN
         */
        if (
          typeof options !== 'undefined' &&
          'verbose' in options &&
          options.verbose
        ) {
          moves.push(make_pretty(ugly_moves[i]))
        } else {
          moves.push(move_to_san(ugly_moves[i], false))
        }
      }

      return moves
    },

    in_check: function() {
      return in_check()
    },

    in_checkmate: function() {
      return in_checkmate()
    },

    in_stalemate: function() {
      return in_stalemate()
    },

    in_draw: function() {
      return (
        half_moves >= 100 ||
        in_stalemate() ||
        insufficient_material() ||
        in_threefold_repetition()
      )
    },

    insufficient_material: function() {
      return insufficient_material()
    },

    in_threefold_repetition: function() {
      return in_threefold_repetition()
    },

    game_over: function() {
      return (
        half_moves >= 100 ||
        in_checkmate() ||
        in_stalemate() ||
        insufficient_material() ||
        in_threefold_repetition()
      )
    },

    validate_fen: function(fen) {
      return validate_fen(fen)
    },

    fen: function() {
      return generate_fen()
    },

    board: function() {
      var output = [],
        row = []

      for (var i = SQUARES.a8; i <= SQUARES.h1; i++) {
        if (board[i] == null) {
          row.push(null)
        } else {
          row.push({ type: board[i].type, color: board[i].color })
        }
        if ((i + 1) & 0x88) {
          output.push(row)
          row = []
          i += 8
        }
      }

      return output
    },

    pgn: function(options) {
      /* using the specification from http://www.chessclub.com/help/PGN-spec
       * example for html usage: .pgn({ max_width: 72, newline_char: "<br />" })
       */
      var newline =
        typeof options === 'object' && typeof options.newline_char === 'string'
          ? options.newline_char
          : '\n'
      var max_width =
        typeof options === 'object' && typeof options.max_width === 'number'
          ? options.max_width
          : 0
      var result = []
      var header_exists = false

      /* add the PGN header headerrmation */
      for (var i in header) {
        /* TODO: order of enumerated properties in header object is not
         * guaranteed, see ECMA-262 spec (section 12.6.4)
         */
        result.push('[' + i + ' "' + header[i] + '"]' + newline)
        header_exists = true
      }

      if (header_exists && history.length) {
        result.push(newline)
      }

      /* pop all of history onto reversed_history */
      var reversed_history = []
      while (history.length > 0) {
        reversed_history.push(undo_move())
      }

      var moves = []
      var move_string = ''

      /* build the list of moves.  a move_string looks like: "3. e3 e6" */
      while (reversed_history.length > 0) {
        var move = reversed_history.pop()

        /* if the position started with black to move, start PGN with 1. ... */
        if (!history.length && move.color === 'b') {
          move_string = move_number + '. ...'
        } else if (move.color === 'w') {
          /* store the previous generated move_string if we have one */
          if (move_string.length) {
            moves.push(move_string)
          }
          move_string = move_number + '.'
        }

        move_string = move_string + ' ' + move_to_san(move, false)
        make_move(move)
      }

      /* are there any other leftover moves? */
      if (move_string.length) {
        moves.push(move_string)
      }

      /* is there a result? */
      if (typeof header.Result !== 'undefined') {
        moves.push(header.Result)
      }

      /* history should be back to what is was before we started generating PGN,
       * so join together moves
       */
      if (max_width === 0) {
        return result.join('') + moves.join(' ')
      }

      /* wrap the PGN output at max_width */
      var current_width = 0
      for (var i = 0; i < moves.length; i++) {
        /* if the current move will push past max_width */
        if (current_width + moves[i].length > max_width && i !== 0) {
          /* don't end the line with whitespace */
          if (result[result.length - 1] === ' ') {
            result.pop()
          }

          result.push(newline)
          current_width = 0
        } else if (i !== 0) {
          result.push(' ')
          current_width++
        }
        result.push(moves[i])
        current_width += moves[i].length
      }

      return result.join('')
    },

    load_pgn: function(pgn, options) {
      // allow the user to specify the sloppy move parser to work around over
      // disambiguation bugs in Fritz and Chessbase
      var sloppy =
        typeof options !== 'undefined' && 'sloppy' in options
          ? options.sloppy
          : false

      function mask(str) {
        return str.replace(/\\/g, '\\')
      }

      function has_keys(object) {
        for (var key in object) {
          return true
        }
        return false
      }

      function parse_pgn_header(header, options) {
        var newline_char =
          typeof options === 'object' &&
          typeof options.newline_char === 'string'
            ? options.newline_char
            : '\r?\n'
        var header_obj = {}
        var headers = header.split(new RegExp(mask(newline_char)))
        var key = ''
        var value = ''

        for (var i = 0; i < headers.length; i++) {
          key = headers[i].replace(/^\[([A-Z][A-Za-z]*)\s.*\]$/, '$1')
          value = headers[i].replace(/^\[[A-Za-z]+\s"(.*)"\]$/, '$1')
          if (trim(key).length > 0) {
            header_obj[key] = value
          }
        }

        return header_obj
      }

      var newline_char =
        typeof options === 'object' && typeof options.newline_char === 'string'
          ? options.newline_char
          : '\r?\n'

      // RegExp to split header. Takes advantage of the fact that header and movetext
      // will always have a blank line between them (ie, two newline_char's).
      // With default newline_char, will equal: /^(\[((?:\r?\n)|.)*\])(?:\r?\n){2}/
      var header_regex = new RegExp(
        '^(\\[((?:' +
          mask(newline_char) +
          ')|.)*\\])' +
          '(?:' +
          mask(newline_char) +
          '){2}'
      )

      // If no header given, begin with moves.
      var header_string = header_regex.test(pgn)
        ? header_regex.exec(pgn)[1]
        : ''

      // Put the board in the starting position
      reset()

      /* parse PGN header */
      var headers = parse_pgn_header(header_string, options)
      for (var key in headers) {
        set_header([key, headers[key]])
      }

      /* load the starting position indicated by [Setup '1'] and
       * [FEN position] */
      if (headers['SetUp'] === '1') {
        if (!('FEN' in headers && load(headers['FEN'], true))) {
          // second argument to load: don't clear the headers
          return false
        }
      }

      /* delete header to get the moves */
      var ms = pgn
        .replace(header_string, '')
        .replace(new RegExp(mask(newline_char), 'g'), ' ')

      /* delete comments */
      ms = ms.replace(/(\{[^}]+\})+?/g, '')

      /* delete recursive annotation variations */
      var rav_regex = /(\([^\(\)]+\))+?/g
      while (rav_regex.test(ms)) {
        ms = ms.replace(rav_regex, '')
      }

      /* delete move numbers */
      ms = ms.replace(/\d+\.(\.\.)?/g, '')

      /* delete ... indicating black to move */
      ms = ms.replace(/\.\.\./g, '')

      /* delete numeric annotation glyphs */
      ms = ms.replace(/\$\d+/g, '')

      /* trim and get array of moves */
      var moves = trim(ms).split(new RegExp(/\s+/))

      /* delete empty entries */
      moves = moves
        .join(',')
        .replace(/,,+/g, ',')
        .split(',')
      var move = ''

      for (var half_move = 0; half_move < moves.length - 1; half_move++) {
        move = move_from_san(moves[half_move], sloppy)

        /* move not possible! (don't clear the board to examine to show the
         * latest valid position)
         */
        if (move == null) {
          return false
        } else {
          make_move(move)
        }
      }

      /* examine last move */
      move = moves[moves.length - 1]
      if (POSSIBLE_RESULTS.indexOf(move) > -1) {
        if (has_keys(header) && typeof header.Result === 'undefined') {
          set_header(['Result', move])
        }
      } else {
        move = move_from_san(move, sloppy)
        if (move == null) {
          return false
        } else {
          make_move(move)
        }
      }
      return true
    },

    header: function() {
      return set_header(arguments)
    },

    ascii: function() {
      return ascii()
    },

    turn: function() {
      return turn
    },

    move: function(move, options) {
      /* The move function can be called with in the following parameters:
       *
       * .move('Nxb7')      <- where 'move' is a case-sensitive SAN string
       *
       * .move({ from: 'h7', <- where the 'move' is a move object (additional
       *         to :'h8',      fields are ignored)
       *         promotion: 'q',
       *      })
       */

      // allow the user to specify the sloppy move parser to work around over
      // disambiguation bugs in Fritz and Chessbase
      var sloppy =
        typeof options !== 'undefined' && 'sloppy' in options
          ? options.sloppy
          : false

      var move_obj = null

      if (typeof move === 'string') {
        move_obj = move_from_san(move, sloppy)
      } else if (typeof move === 'object') {
        var moves = generate_moves()

        /* convert the pretty move object to an ugly move object */
        for (var i = 0, len = moves.length; i < len; i++) {
          if (
            move.from === algebraic(moves[i].from) &&
            move.to === algebraic(moves[i].to) &&
            (!('promotion' in moves[i]) ||
              move.promotion === moves[i].promotion)
          ) {
            move_obj = moves[i]
            break
          }
        }
      }

      /* failed to find move */
      if (!move_obj) {
        return null
      }

      /* need to make a copy of move because we can't generate SAN after the
       * move is made
       */
      var pretty_move = make_pretty(move_obj)

      make_move(move_obj)

      return pretty_move
    },

    undo: function() {
      var move = undo_move()
      return move ? make_pretty(move) : null
    },

    clear: function() {
      return clear()
    },

    put: function(piece, square) {
      return put(piece, square)
    },

    get: function(square) {
      return get(square)
    },

    remove: function(square) {
      return remove(square)
    },

    perft: function(depth) {
      return perft(depth)
    },

    square_color: function(square) {
      if (square in SQUARES) {
        var sq_0x88 = SQUARES[square]
        return (rank(sq_0x88) + file(sq_0x88)) % 2 === 0 ? 'light' : 'dark'
      }

      return null
    },

    history: function(options) {
      var reversed_history = []
      var move_history = []
      var verbose =
        typeof options !== 'undefined' &&
        'verbose' in options &&
        options.verbose

      while (history.length > 0) {
        reversed_history.push(undo_move())
      }

      while (reversed_history.length > 0) {
        var move = reversed_history.pop()
        if (verbose) {
          move_history.push(make_pretty(move))
        } else {
          move_history.push(move_to_san(move))
        }
        make_move(move)
      }

      return move_history
    }
  }
}

/* export Chess object if using node or any other CommonJS compatible
 * environment */
if (typeof exports !== 'undefined') exports.Chess = Chess
/* export Chess object for any RequireJS compatible environment */
if (typeof define !== 'undefined')
  define(function() {
    return Chess
  })

/* ===================================================================
   PGN parser – Tréning otvorenia
   Číta PGN s viacerými partiami (kapitolami), podvariantmi, komentármi,
   značkami (NAG), hlavičkou [FEN], šípkami [%cal] a poľami [%csl].
   Každá partia sa zmení na strom ťahov (uzly so FEN pozíciou).
   =================================================================== */
var PGNParser = (function () {
  'use strict';

  var DEFAULT_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  var SUFFIX_NAG = { '!': 1, '?': 2, '!!': 3, '??': 4, '!?': 5, '?!': 6 };
  /* značky hodnotenia napísané slovom mimo komentára (niektoré programy ich nezapisujú ako $14) */
  var GLYPH_NAG = { '=': 10, '\u221E': 13, '+=': 14, '+/=': 14, '\u2A72': 14, '=+': 15, '=/+': 15, '\u2A71': 15,
    '\u00B1': 16, '+/-': 16, '+/\u2212': 16, '\u2213': 17, '-/+': 17, '\u2212/+': 17,
    '+-': 18, '+\u2212': 18, '-+': 19, '\u2212+': 19, 'N': 146 };
  var nextId = 1;

  /* ---------- tokenizer ---------- */
  function tokenize(text) {
    var toks = [], i = 0, n = text.length;
    /* začiatok najbližšieho riadka s hlavičkou ([Event "…"]) za miestom from, alebo -1 – hranica, za ktorú komentár nesiaha */
    var hdrRe = /\n[ \t]*\[[A-Za-z][A-Za-z0-9_]*[ \t]+"[^"\n]*"[ \t]*\][ \t]*\r?(?=\n|$)/g, hdrPos = -2;
    function nextHeader(from) {
      if (hdrPos !== -1 && hdrPos < from) { hdrRe.lastIndex = from; var hm = hdrRe.exec(text); hdrPos = hm ? hm.index : -1; }
      return hdrPos;
    }
    while (i < n) {
      var c = text[i];
      if (c === '{') {
        var first = text.indexOf('}', i + 1), hdr = nextHeader(i), end, unclosed = false;
        if (first < 0 || (hdr >= 0 && hdr < first)) {       // komentár bez konca: ukončí sa pred ďalšou partiou
          end = hdr >= 0 ? hdr : n; unclosed = true;
        } else {
          end = first;
          var inner = text.indexOf('{', i + 1);
          if (inner >= 0 && inner < first) {                // zátvorky vo vnútri komentára: koniec je až párová zátvorka
            var lim = hdr >= 0 ? hdr : n, depth = 1;
            for (var k0 = i + 1; k0 < lim; k0++) {
              var cc = text.charCodeAt(k0);
              if (cc === 123) depth++;
              else if (cc === 125 && --depth === 0) { end = k0; break; }
            }
          }
        }
        toks.push({ t: 'comment', v: text.slice(i + 1, end) });
        if (unclosed) toks.push({ t: 'warn', v: '{' });
        i = unclosed ? end : end + 1; continue;
      }
      if (c === '}' || c === ']') {                         // osamotená zátvorka mimo komentára a hlavičky – preskočí sa
        toks.push({ t: 'warn', v: c });
        i++; continue;
      }
      if (c === ';') {
        var k = text.indexOf('\n', i);
        var e2 = k < 0 ? n : k;
        toks.push({ t: 'comment', v: text.slice(i + 1, e2) });
        i = e2; continue;
      }
      if (c === '%' && (i === 0 || text[i - 1] === '\n')) {
        var k2 = text.indexOf('\n', i);
        i = k2 < 0 ? n : k2; continue;
      }
      if (c === '[') {
        var m = /^\[\s*([A-Za-z0-9_]+)\s+"((?:[^"\\]|\\.)*)"\s*\]/.exec(text.slice(i, i + 4000));
        if (m) {
          toks.push({ t: 'tag', k: m[1], v: m[2].replace(/\\(.)/g, '$1') });
          i += m[0].length; continue;
        }
        i++; continue;
      }
      if (c === '(') { toks.push({ t: '(' }); i++; continue; }
      if (c === ')') { toks.push({ t: ')' }); i++; continue; }
      if (/\s/.test(c)) { i++; continue; }
      var j2 = i;
      while (j2 < n && !/[\s{}()\[\];]/.test(text[j2])) j2++;
      if (j2 === i) { i++; continue; }                      // poistka: čítanie sa vždy posunie ďalej
      var w = text.slice(i, j2);
      i = j2;
      var tk = classifyWord(w);
      if (tk) toks.push(tk);
    }
    return toks;
  }

  function classifyWord(w) {
    if (w === '1-0' || w === '0-1' || w === '1/2-1/2' || w === '\u00BD-\u00BD' || w === '*') return { t: 'result', v: w };
    if (/^\$\d+$/.test(w)) return { t: 'nag', v: parseInt(w.slice(1), 10) };
    if (/^\d+\.*$/.test(w)) return null;                 // samotné číslo ťahu
    var m = /^(\d+)(\.+)(.+)$/.exec(w);                   // "3.d5", "16...Bf5"
    if (m) w = m[3];
    if (w === '--' || w === 'Z0' || w === '@@') return { t: 'null' };
    if (SUFFIX_NAG[w]) return { t: 'nag', v: SUFFIX_NAG[w] };   // značka „!“ alebo „?“ oddelená medzerou patrí k predošlému ťahu
    var nag = null;
    var s = /^(.*?)(!!|\?\?|!\?|\?!|!|\?)$/.exec(w);
    if (s && s[1]) { w = s[1]; nag = SUFFIX_NAG[s[2]]; }
    w = w.replace(/^[0o]-[0o]-[0o]/i, 'O-O-O').replace(/^[0o]-[0o]/i, 'O-O');
    if (!/[A-Za-z][0-9]/.test(w) && !/^O-O/.test(w)) {          // nie je to ťah: nemá pole (písmeno a číslo) ani rošádu
      if (GLYPH_NAG[w]) return { t: 'nag', v: GLYPH_NAG[w] };   // značka hodnotenia (+=, ± …) sa priradí k ťahu
      if (/^(e\.?p\.?|ch\.?|dbl\.?ch\.?|mate|D)$/.test(w)) return null;   // „e.p.“, „ch“, značka diagramu – bez významu
      return { t: 'junk', v: w };                               // iné slovo mimo komentára – preskočí sa s upozornením
    }
    return { t: 'move', san: w, nag: nag };
  }

  /* ---------- rozdelenie na partie ---------- */
  function splitGames(tokens) {
    var games = [], g = null;
    for (var i = 0; i < tokens.length; i++) {
      var tk = tokens[i];
      if (tk.t === 'tag') {
        if (!g || g.body) { g = { headers: {}, tokens: [], body: false }; games.push(g); }
        g.headers[tk.k] = tk.v;
        continue;
      }
      if (!g) { g = { headers: {}, tokens: [], body: false }; games.push(g); }
      g.tokens.push(tk);
      if (tk.t !== 'warn' && tk.t !== 'junk') g.body = true;   // preskočené slovo či zátvorka medzi hlavičkami partiu nerozdelí
      if (tk.t === 'result') g = null;     // ďalšie ťahy bez hlavičky = nová partia
    }
    return games.filter(function (x) {
      return x.tokens.some(function (t) { return t.t === 'move' || t.t === 'comment'; });
    });
  }

  /* ---------- komentáre ---------- */
  function parseComment(raw) {
    var res = { text: '', arrows: [], squares: [], mdl: 0 };
    var s = raw;
    s = s.replace(/\[%cal\s+([^\]]*)\]/g, function (_, v) {
      v.split(',').forEach(function (a) {
        var m = /^([RGBY])([a-h][1-8])([a-h][1-8])$/.exec(a.trim());
        if (m) res.arrows.push({ c: m[1], f: m[2], t: m[3] });
      });
      return ' ';
    });
    s = s.replace(/\[%csl\s+([^\]]*)\]/g, function (_, v) {
      v.split(',').forEach(function (a) {
        var m = /^([RGBY])([a-h][1-8])$/.exec(a.trim());
        if (m) res.squares.push({ c: m[1], sq: m[2] });
      });
      return ' ';
    });
    s = s.replace(/\[%mdl\s+(\d+)\s*\]/g, function (_, v) { res.mdl = parseInt(v, 10); return ' '; });
    s = s.replace(/\[%[^\]]*\]/g, ' ');                       // [%clk], [%eval] …
    s = s.replace(/\[\/(?:variation|course|chapter)\/[^\]]*\]/g, ''); // odkazy Chessable
    s = s.replace(/[{}]/g, ' ');
    s = s.replace(/\r/g, '');
    res.text = s.split(/\n\s*\n/).map(function (p) { return p.replace(/\s+/g, ' ').trim(); })
      .filter(Boolean).join('\n\n');
    return res;
  }

  /* ---------- pomocné ---------- */
  function fenParts(fen) { return fen.split(/\s+/); }
  function flipSide(fen) {
    var p = fenParts(fen);
    if (p.length < 6) { while (p.length < 6) p.push(p.length === 4 ? '0' : '1'); }
    var wasBlack = p[1] === 'b';
    p[1] = wasBlack ? 'w' : 'b';
    p[3] = '-';
    if (wasBlack) p[5] = String(parseInt(p[5], 10) + 1);
    return p.join(' ');
  }
  function makeNode(parent, fen, san, uci, isNull) {
    var p = parent ? fenParts(parent.fen) : null;
    return {
      id: 'n' + (nextId++),
      parent: parent,
      fen: fen,
      san: san || null,
      uci: uci || null,
      from: uci && !isNull ? uci.slice(0, 2) : null,
      to: uci && !isNull ? uci.slice(2, 4) : null,
      isNull: !!isNull,
      color: p ? p[1] : null,                    // farba, ktorá ťah urobila
      moveNumber: p ? parseInt(p[5], 10) || 1 : 0,
      ply: parent ? parent.ply + 1 : 0,
      depth: 99,
      children: [],
      nags: [],
      before: [],                                // komentáre pred ťahom
      after: [],                                 // komentáre po ťahu
      arrows: [],
      squares: [],
      mdl: 0
    };
  }
  function addComment(list, text) {
    if (text && list.indexOf(text) < 0) list.push(text);
  }
  function addNag(node, nag) {
    if (nag && node.nags.indexOf(nag) < 0) node.nags.push(nag);
  }


  /* ---------- rýchle prehrávanie ťahov ----------
     Načítanie PGN stálo skoro celé na knižnici chess.js: pri každom ťahu zo zápisu vygeneruje všetky ťahy pozície
     a každý z nich prevedie na zápis. Tu sa ťah zo zápisu nájde priamo na šachovnici. Výsledok (pozícia FEN, zápis
     ťahu) je navlas rovnaký ako z chess.js. Rýchla cesta prijme len ťah zapísaný presne podľa pravidiel a v bežnej
     pozícii; všetko ostatné (voľnejší zápis, nezvyčajná pozícia z hlavičky FEN, nemožný ťah) rieši chess.js ako
     doteraz, takže chybové hlásenia zostávajú rovnaké. */
  var FP = (function () {
    var bd = new Int8Array(64);           // a8 = 0 … h1 = 63; 0 = prázdne, biele P N B R Q K = 1 až 6, čierne = 9 až 14
    var turn = 0;                         // 0 = biely, 8 = čierny (zhodné s bitom farby figúry)
    var cast = 0;                         // 1 = K, 2 = Q, 4 = k, 8 = q
    var ep = -1, half = 0, full = 1, ok = false, kingW = -1, kingB = -1;
    var CH = ['', 'P', 'N', 'B', 'R', 'Q', 'K', '', '', 'p', 'n', 'b', 'r', 'q', 'k'];
    var CODE = { P: 1, N: 2, B: 3, R: 4, Q: 5, K: 6, p: 9, n: 10, b: 11, r: 12, q: 13, k: 14 };
    var TYPE = { N: 2, B: 3, R: 4, Q: 5, K: 6 };
    var NR = [1, 2, -1, -2, 1, 2, -1, -2], NF = [2, 1, 2, 1, -2, -1, -2, -1];
    var KR = [1, -1, 0, 0, 1, 1, -1, -1], KF = [0, 0, 1, -1, 1, -1, 1, -1];     // smery 0–3 rovné, 4–7 šikmé
    var RE = /^([KQRBN])?([a-h])?([1-8])?(x)?([a-h])([1-8])([QRBN])?$/;
    function name(sq) { return 'abcdefgh'.charAt(sq & 7) + '87654321'.charAt(sq >> 3); }

    /* napáda farba by (0 alebo 8) pole sq? */
    function attacked(sq, by) {
      var r = sq >> 3, f = sq & 7, i, rr, ff, pc, dr, df;
      if (by === 0) { if (r < 7 && ((f > 0 && bd[sq + 7] === 1) || (f < 7 && bd[sq + 9] === 1))) return true; }
      else if (r > 0 && ((f > 0 && bd[sq - 9] === 9) || (f < 7 && bd[sq - 7] === 9))) return true;
      var kn = by + 2, bi = by + 3, ro = by + 4, qu = by + 5, kg = by + 6;
      for (i = 0; i < 8; i++) {
        rr = r + NR[i]; ff = f + NF[i];
        if (rr >= 0 && rr < 8 && ff >= 0 && ff < 8 && bd[rr * 8 + ff] === kn) return true;
        dr = KR[i]; df = KF[i]; rr = r + dr; ff = f + df;
        if (rr >= 0 && rr < 8 && ff >= 0 && ff < 8) {
          pc = bd[rr * 8 + ff];
          if (pc === kg) return true;
          while (true) {
            if (pc !== 0) { if (pc === qu || pc === (i < 4 ? ro : bi)) return true; break; }
            rr += dr; ff += df;
            if (rr < 0 || rr > 7 || ff < 0 || ff > 7) break;
            pc = bd[rr * 8 + ff];
          }
        }
      }
      return false;
    }

    /* dosiahne figúra typu t (2 až 6) z poľa from pole to? (bez ohľadu na šach vlastnému kráľovi) */
    function reaches(t, from, to) {
      var dr = (to >> 3) - (from >> 3), df = (to & 7) - (from & 7), ar = dr < 0 ? -dr : dr, af = df < 0 ? -df : df;
      if (t === 2) return (ar === 1 && af === 2) || (ar === 2 && af === 1);
      if (t === 6) return ar <= 1 && af <= 1 && ar + af > 0;
      var diag = ar === af && ar > 0, orth = (ar === 0) !== (af === 0);
      if (t === 3 ? !diag : (t === 4 ? !orth : !(diag || orth))) return false;
      var step = (dr > 0 ? 8 : (dr < 0 ? -8 : 0)) + (df > 0 ? 1 : (df < 0 ? -1 : 0)), s = from + step;
      while (s !== to) { if (bd[s] !== 0) return false; s += step; }
      return true;
    }

    /* nezostane po ťahu from–to kráľ strany na ťahu v šachu? (epCap = pole pešiaka braného mimochodom, inak -1) */
    function safeAfter(from, to, epCap) {
      var pc = bd[from], cap = bd[to], capEp = 0, res;
      bd[to] = pc; bd[from] = 0;
      if (epCap >= 0) { capEp = bd[epCap]; bd[epCap] = 0; }
      res = !attacked((pc & 7) === 6 ? to : (turn === 0 ? kingW : kingB), turn ^ 8);
      bd[from] = pc; bd[to] = cap;
      if (epCap >= 0) bd[epCap] = capEp;
      return res;
    }

    /* má strana na ťahu aspoň jeden ťah? (volá sa len v šachu, preto bez rošády) */
    function hasLegalMove() {
      var us = turn, s, pc, t, i, r, f, rr, ff, d, tsq, tg;
      for (s = 0; s < 64; s++) {
        pc = bd[s];
        if (pc === 0 || (pc & 8) !== us) continue;
        t = pc & 7; r = s >> 3; f = s & 7;
        if (t === 1) {
          var dir = us === 0 ? -8 : 8, one = s + dir;
          if (bd[one] === 0) {
            if (safeAfter(s, one, -1)) return true;
            if (r === (us === 0 ? 6 : 1) && bd[one + dir] === 0 && safeAfter(s, one + dir, -1)) return true;
          }
          for (d = -1; d <= 1; d += 2) {
            ff = f + d;
            if (ff < 0 || ff > 7) continue;
            tsq = one + d; tg = bd[tsq];
            if (tg !== 0) { if ((tg & 8) !== us && safeAfter(s, tsq, -1)) return true; }
            else if (tsq === ep && safeAfter(s, tsq, tsq - dir)) return true;
          }
        } else if (t === 2 || t === 6) {
          for (i = 0; i < 8; i++) {
            rr = r + (t === 2 ? NR[i] : KR[i]); ff = f + (t === 2 ? NF[i] : KF[i]);
            if (rr < 0 || rr > 7 || ff < 0 || ff > 7) continue;
            tsq = rr * 8 + ff; tg = bd[tsq];
            if (tg !== 0 && (tg & 8) === us) continue;
            if (safeAfter(s, tsq, -1)) return true;
          }
        } else {
          for (i = (t === 3 ? 4 : 0); i < (t === 4 ? 4 : 8); i++) {
            rr = r + KR[i]; ff = f + KF[i];
            while (rr >= 0 && rr < 8 && ff >= 0 && ff < 8) {
              tsq = rr * 8 + ff; tg = bd[tsq];
              if (tg !== 0 && (tg & 8) === us) break;
              if (safeAfter(s, tsq, -1)) return true;
              if (tg !== 0) break;
              rr += KR[i]; ff += KF[i];
            }
          }
        }
      }
      return false;
    }

    /* Nastaví pozíciu z FEN (v tvare, aký vracia chess.js). Vráti false pri pozícii, ktorú rýchla cesta nerieši:
       iný počet kráľov, pešiak na krajnom rade, právo na rošádu bez kráľa a veže na mieste, pole pre branie
       mimochodom bez pešiaka, šach strane, ktorá nie je na ťahu. */
    function load(fen) {
      ok = false;
      var p = fen.split(' ');
      if (p.length !== 6) return false;
      var rows = p[0], sq = 0, i, c, code, wk = 0, bk = 0;
      for (i = 0; i < 64; i++) bd[i] = 0;
      for (i = 0; i < rows.length; i++) {
        c = rows.charCodeAt(i);
        if (c === 47) { if ((sq & 7) !== 0) return false; continue; }
        if (c >= 49 && c <= 56) { sq += c - 48; if (sq > 64) return false; continue; }
        code = CODE[rows.charAt(i)];
        if (!code || sq > 63) return false;
        bd[sq] = code;
        if (code === 6) { wk++; kingW = sq; } else if (code === 14) { bk++; kingB = sq; }
        sq++;
      }
      if (sq !== 64 || wk !== 1 || bk !== 1) return false;
      for (i = 0; i < 8; i++) if ((bd[i] & 7) === 1 || (bd[56 + i] & 7) === 1) return false;
      if (p[1] !== 'w' && p[1] !== 'b') return false;
      turn = p[1] === 'w' ? 0 : 8;
      cast = 0;
      if (p[2] !== '-') {
        for (i = 0; i < p[2].length; i++) {
          c = p[2].charAt(i);
          if (c === 'K') cast |= 1; else if (c === 'Q') cast |= 2; else if (c === 'k') cast |= 4; else if (c === 'q') cast |= 8; else return false;
        }
      }
      if (((cast & 1) && !(bd[60] === 6 && bd[63] === 4)) || ((cast & 2) && !(bd[60] === 6 && bd[56] === 4)) ||
          ((cast & 4) && !(bd[4] === 14 && bd[7] === 12)) || ((cast & 8) && !(bd[4] === 14 && bd[0] === 12))) return false;
      ep = -1;
      if (p[3] !== '-') {
        if (!/^[a-h][36]$/.test(p[3])) return false;
        ep = (56 - p[3].charCodeAt(1)) * 8 + (p[3].charCodeAt(0) - 97);
        if (turn === 0 ? ((ep >> 3) !== 2 || bd[ep] !== 0 || bd[ep + 8] !== 9) : ((ep >> 3) !== 5 || bd[ep] !== 0 || bd[ep - 8] !== 1)) return false;
      }
      if (!/^\d+$/.test(p[4]) || !/^\d+$/.test(p[5])) return false;
      half = parseInt(p[4], 10); full = parseInt(p[5], 10);
      if (attacked(turn === 0 ? kingB : kingW, turn)) return false;
      ok = true;
      return true;
    }

    function fen() {
      var out = '', e = 0, s, pc;
      for (s = 0; s < 64; s++) {
        pc = bd[s];
        if (pc === 0) e++;
        else { if (e) { out += e; e = 0; } out += CH[pc]; }
        if ((s & 7) === 7) { if (e) { out += e; e = 0; } if (s !== 63) out += '/'; }
      }
      var cf = (cast & 1 ? 'K' : '') + (cast & 2 ? 'Q' : '') + (cast & 4 ? 'k' : '') + (cast & 8 ? 'q' : '');
      return out + (turn === 0 ? ' w ' : ' b ') + (cf || '-') + ' ' + (ep < 0 ? '-' : name(ep)) + ' ' + half + ' ' + full;
    }

    /* Zahrá ťah zapísaný v SAN bez ozdôb (bez „+“, „#“, „!“, „?“ a „=“). Vráti { san, uci } so zápisom v tvare,
       aký dáva chess.js, alebo null – vtedy sa pozícia nezmenila a ťah má posúdiť chess.js. */
    function move(clean) {
      if (!ok) return null;
      var us = turn, them = us ^ 8, from = -1, to, promo = 0, epCap = -1, big = false, castle = 0, san, i, j, s;
      var dir = us === 0 ? 8 : -8;                       // smer, z ktorého pešiak prichádza
      if (clean === 'O-O' || clean === 'O-O-O') {
        var ks = us === 0 ? 60 : 4, kside = clean.length === 3;
        if (!(cast & (us === 0 ? (kside ? 1 : 2) : (kside ? 4 : 8)))) return null;
        if (kside) { if (bd[ks + 1] !== 0 || bd[ks + 2] !== 0 || attacked(ks, them) || attacked(ks + 1, them) || attacked(ks + 2, them)) return null; }
        else if (bd[ks - 1] !== 0 || bd[ks - 2] !== 0 || bd[ks - 3] !== 0 || attacked(ks, them) || attacked(ks - 1, them) || attacked(ks - 2, them)) return null;
        from = ks; to = kside ? ks + 2 : ks - 2; castle = kside ? 1 : 2; san = clean;
      } else {
        var m = RE.exec(clean);
        if (!m) return null;
        to = (56 - m[6].charCodeAt(0)) * 8 + (m[5].charCodeAt(0) - 97);
        var tg = bd[to];
        if (tg !== 0 && (tg & 8) === us) return null;
        if (!m[1]) {                                     // pešiak
          if (m[3]) return null;
          if (((to >> 3) === (us === 0 ? 0 : 7)) !== !!m[7]) return null;      // premena práve na poslednom rade
          if (m[4]) {
            if (!m[2]) return null;
            var d = (m[2].charCodeAt(0) - 97) - (to & 7);
            if (d !== 1 && d !== -1) return null;
            from = to + dir + d;
            if (from < 0 || from > 63 || bd[from] !== us + 1) return null;
            if (tg === 0) { if (to !== ep) return null; epCap = to + dir; }
            san = m[2] + 'x' + m[5] + m[6];
          } else {
            if (m[2] || tg !== 0) return null;
            from = to + dir;
            if (from < 0 || from > 63) return null;
            if (bd[from] !== us + 1) {
              if (bd[from] !== 0) return null;
              from += dir;
              if (from < 0 || from > 63 || bd[from] !== us + 1 || (from >> 3) !== (us === 0 ? 6 : 1)) return null;
              big = true;
            }
            san = m[5] + m[6];
          }
          if (!safeAfter(from, to, epCap)) return null;
          if (m[7]) { promo = TYPE[m[7]]; san += '=' + m[7]; }
        } else {                                         // figúra
          if (m[7] || (tg !== 0) !== !!m[4]) return null;
          var t = TYPE[m[1]], code = us + t, cand = [], n = 0;
          for (s = 0; s < 64; s++) if (bd[s] === code && reaches(t, s, to) && safeAfter(s, to, -1)) cand[n++] = s;
          if (!n) return null;
          var hf = m[2] ? m[2].charCodeAt(0) - 97 : -1, hr = m[3] ? 56 - m[3].charCodeAt(0) : -1;
          for (i = 0; i < n && from < 0; i++) {          // rozlíšenie v zápise musí byť presne to, ktoré patrí podľa pravidiel
            s = cand[i];
            var sr = 0, sf = 0;
            for (j = 0; j < n; j++) if (j !== i) { if ((cand[j] >> 3) === (s >> 3)) sr++; if ((cand[j] & 7) === (s & 7)) sf++; }
            var wantF = n > 1 && !(sf > 0 && sr === 0), wantR = n > 1 && sf > 0;
            if ((hf >= 0) !== wantF || (hr >= 0) !== wantR) continue;
            if ((wantF && hf !== (s & 7)) || (wantR && hr !== (s >> 3))) continue;
            from = s;
          }
          if (from < 0) return null;
          san = clean;
        }
      }
      /* ťah je prijatý – zahrať ho */
      var pc = bd[from], cap = bd[to];
      bd[to] = promo ? us + promo : pc; bd[from] = 0;
      if (epCap >= 0) bd[epCap] = 0;
      if ((pc & 7) === 6) {
        if (us === 0) kingW = to; else kingB = to;
        if (castle === 1) { bd[to - 1] = bd[to + 1]; bd[to + 1] = 0; }
        else if (castle === 2) { bd[to + 1] = bd[to - 2]; bd[to - 2] = 0; }
        cast &= us === 0 ? 12 : 3;
      }
      if (us === 0) { if (from === 56) cast &= 13; else if (from === 63) cast &= 14; if (to === 0) cast &= 7; else if (to === 7) cast &= 11; }
      else { if (from === 0) cast &= 7; else if (from === 7) cast &= 11; if (to === 56) cast &= 13; else if (to === 63) cast &= 14; }
      ep = big ? to + dir : -1;
      half = ((pc & 7) === 1 || cap !== 0 || epCap >= 0) ? 0 : half + 1;
      if (us === 8) full++;
      turn = them;
      if (attacked(them === 0 ? kingW : kingB, us)) san += hasLegalMove() ? '+' : '#';
      return { san: san, uci: name(from) + name(to) + (promo ? m[7].toLowerCase() : '') };
    }

    return { load: load, move: move, fen: fen };
  })();

  /* ---------- stavba stromu jednej partie ---------- */
  function buildChapter(game, index, slow) {
    var errors = [];
    var chess = new Chess();
    var startFen = DEFAULT_FEN;
    if (game.headers.FEN) {
      if (chess.load(game.headers.FEN)) startFen = chess.fen();
      else errors.push({ text: 'Neplatná hlavička [FEN] – použitá základná pozícia.' });
    }
    var root = makeNode(null, startFen);
    root.depth = 0;
    root.intro = [];

    var cur = root, last = null, atStart = true, pending = [], depth = 0;
    var stack = [];
    var fpAt = null;                    // uzol, ktorého pozícia je práve nastavená v rýchlom prehrávaní
    var skip = false, skipNest = 0;
    var junk = [], stray = [], unclosed = false;

    for (var i = 0; i < game.tokens.length; i++) {
      var tk = game.tokens[i];
      if (skip) {
        if (tk.t === '(') { skipNest++; continue; }
        if (tk.t === ')') {
          if (skipNest > 0) { skipNest--; continue; }
          skip = false;                 // pokračuje normálnym spracovaním ')'
        } else continue;
      }
      switch (tk.t) {
        case 'comment': {
          var c = parseComment(tk.v);
          if (atStart) {
            if (depth === 0 && !last) { addComment(root.intro, c.text); root.arrows = root.arrows.concat(c.arrows); root.squares = root.squares.concat(c.squares); }
            else if (c.text) pending.push(c.text);
          } else if (last) {
            addComment(last.after, c.text);
            last.arrows = last.arrows.concat(c.arrows);
            last.squares = last.squares.concat(c.squares);
            if (c.mdl) last.mdl = c.mdl;
          }
          break;
        }
        case 'nag':
          if (last) addNag(last, tk.v);
          break;
        case 'junk':
          if (junk.indexOf(tk.v) < 0) junk.push(tk.v);
          break;
        case 'warn':
          if (tk.v === '{') unclosed = true;
          else if (stray.indexOf(tk.v) < 0) stray.push(tk.v);
          break;
        case 'move':
        case 'null': {
          var parent = cur, node = null;
          if (tk.t === 'null') {
            node = makeNode(parent, flipSide(parent.fen), '--', '--', true);
            parent.children.push(node);
          } else {
            var fm = null;
            if (!slow) {
              if (fpAt !== parent) { FP.load(parent.fen); fpAt = parent; }
              fm = FP.move(tk.san.replace(/=/, '').replace(/[+#]?[?!]*$/, ''));
            }
            if (fm) {
              node = makeNode(parent, FP.fen(), fm.san, fm.uci, false);
              fpAt = node;
              parent.children.push(node);
            }
            var ok = fm ? true : chess.load(parent.fen);
            var mv = fm ? fm : (ok ? chess.move(tk.san, { sloppy: true }) : null);
            if (!mv) {
              errors.push({
                text: 'Ťah \u201E' + tk.san + '\u201C (' + parent.fen.split(' ')[5] + '. ťah, ' +
                  (depth === 0 ? 'hlavný variant' : 'podvariant') + ') sa nedá zahrať – zvyšok ' +
                  (depth === 0 ? 'hlavného variantu' : 'podvariantu') + ' je vynechaný.'
              });
              skip = true; skipNest = 0;
              break;
            }
            // každý ťah z PGN je samostatný uzol (aj keď sa opakuje v podvariante) –
            // tak zostane zachované poradie textu presne podľa autora
            if (!fm) {
              node = makeNode(parent, chess.fen(), mv.san, mv.from + mv.to + (mv.promotion || ''), false);
              parent.children.push(node);
            }
          }
          if (depth < node.depth) node.depth = depth;
          addNag(node, tk.nag);
          for (var p2 = 0; p2 < pending.length; p2++) addComment(node.before, pending[p2]);
          pending = [];
          last = node; cur = node; atStart = false;
          break;
        }
        case '(':
          stack.push({ cur: cur, last: last, atStart: atStart, pending: pending });
          depth++;
          if (last) cur = last.parent;
          last = null; atStart = true; pending = [];
          break;
        case ')': {
          if (!stack.length) break;
          var st = stack.pop();
          depth--;
          if (pending.length) {                           // podvariant bez ťahov – len komentár
            var target = st.last || null;
            for (var p3 = 0; p3 < pending.length; p3++) {
              if (target) addComment(target.after, pending[p3]); else addComment(root.intro, pending[p3]);
            }
          }
          cur = st.cur; last = st.last; atStart = st.atStart; pending = st.pending;
          break;
        }
        default: break;
      }
    }

    if (unclosed) errors.push({ text: 'Komentár nie je ukončený zátvorkou } – program ho ukončil pred ďalšou partiou. Skontroluj koniec tejto kapitoly.' });
    if (stray.length) errors.push({ text: 'Osamotená zátvorka ' + stray.join(' a ') + ' mimo komentára – program ju preskočil. Skontroluj zátvorky v komentároch tejto kapitoly.' });
    if (junk.length) errors.push({ text: 'Slová mimo komentára, ktoré nie sú ťahy, program preskočil: ' + junk.slice(0, 8).join(', ') + (junk.length > 8 ? ' a ďalšie' : '') + '.' });

    // odstrániť prázdne nulové ťahy (Chessable "17.--"), zoradiť deti: hlavný ťah prvý
    (function tidy(node) {
      node.children = node.children.filter(function (ch) {
        tidy(ch);
        if (ch.isNull && ch.children.length === 0) {
          ch.after.forEach(function (t) { addComment(node.after, t); });
          return false;
        }
        return true;
      });
      node.children.sort(function (a, b) { return a.depth - b.depth; });
    })(root);

    var mainline = [], mdlNode = null, n = root;
    while (n.children.length && n.children[0].depth === 0) {
      n = n.children[0];
      mainline.push(n);
      if (n.mdl === 32768 && !mdlNode) mdlNode = n;
    }
    var count = { moves: 0, comments: 0 };
    (function cnt(node) {
      node.children.forEach(function (ch) {
        if (!ch.isNull) count.moves++;
        count.comments += ch.before.length + ch.after.length;
        cnt(ch);
      });
    })(root);

    return {
      index: index,
      headers: game.headers,
      name: '',
      root: root,
      mainline: mainline,
      mdlNode: mdlNode,
      lastMoveNumber: mainline.length ? mainline[mainline.length - 1].moveNumber : 0,
      moveCount: count.moves,
      commentCount: count.comments + root.intro.length,
      errors: errors
    };
  }

  /* ---------- názvy kapitol ---------- */
  function sanLine(nodes, maxPly) {
    var out = [];
    for (var i = 0; i < nodes.length && i < maxPly; i++) {
      var nd = nodes[i];
      if (nd.color === 'w') out.push(nd.moveNumber + '.' + nd.san);
      else out.push(i === 0 ? nd.moveNumber + '...' + nd.san : nd.san);
    }
    return out.join(' ');
  }
  function nameChapters(chapters) {
    function distinct(k) {
      var s = {};
      chapters.forEach(function (c) { s[c.headers[k] || ''] = 1; });
      return Object.keys(s).length;
    }
    var whiteConst = distinct('White') === 1, blackVar = distinct('Black') > 1;
    var eventVar = distinct('Event') > 1;
    chapters.forEach(function (c) {
      var h = c.headers, name = '';
      if (h.ChapterName) name = h.ChapterName;
      else if (whiteConst && blackVar && chapters.length > 1) name = h.Black || '';
      else if (eventVar) name = (h.Event || '').replace(/^.*?:\s*/, '');
      else if (h.White && h.White !== '?' && h.Black && h.Black !== '?') name = h.White + ' \u2013 ' + h.Black;
      if (!name || name === '?') name = sanLine(c.mainline, 8) || ('Kapitola ' + c.index);
      c.name = name;
    });
  }

  function courseTitle(chapters) {
    if (!chapters.length) return '';
    var ev = chapters[0].headers.Event || '';
    for (var i = 1; i < chapters.length; i++) if ((chapters[i].headers.Event || '') !== ev) return '';
    return ev && ev !== '?' ? ev : '';
  }

  /* Za ktorú stranu je repertoár: 1. hlavička [Orientation] alebo značka z Chessable, 2. vetvenie –
     hráč má v pozícii spravidla jeden ťah, vetví sa súper. Bez jasného znaku ('' v poli why) zostáva biely. */
  function guessColor(chapters) {
    var w = 0, b = 0;
    chapters.forEach(function (c) {
      var o = (c.headers.Orientation || '').toLowerCase();
      if (o === 'white') w += 5; else if (o === 'black') b += 5;
      if (c.mdlNode) { if (c.mdlNode.color === 'w') w++; else b++; }
    });
    if (w !== b) return { color: b > w ? 'b' : 'w', why: 'header' };
    var bw = 0, bb = 0;                                   // počet pozícií, v ktorých má biely / čierny v PGN viac ťahov
    chapters.forEach(function (c) {
      (function walk(n) {
        var kids = 0;
        for (var i = 0; i < n.children.length; i++) if (!n.children[i].isNull) kids++;
        if (kids > 1) { if (n.fen.split(' ')[1] === 'w') bw++; else bb++; }
        n.children.forEach(walk);
      })(c.root);
    });
    var lo = Math.min(bw, bb), hi = Math.max(bw, bb);
    if (hi - lo >= 5 && hi >= 1.5 * lo) return { color: bw < bb ? 'w' : 'b', why: 'branch' };   // prehľady otvorení majú vetvenie vyrovnané
    return { color: 'w', why: '' };
  }

  /* ---------- hlavná funkcia ---------- */
  function parse(text, opts) {
    nextId = 1;
    var slow = !!(opts && opts.slow);     // len na porovnanie v testoch: všetky ťahy cez chess.js ako pred verziou 1.5
    var tokens = tokenize(text.replace(/^\uFEFF/, ''));
    var games = splitGames(tokens);
    var chapters = games.map(function (g, i) { return buildChapter(g, i + 1, slow); });
    /* súbor bez jediného ťahu a bez hlavičiek nie je PGN (napr. obyčajný text) */
    if (!chapters.some(function (c) { return c.moveCount > 0 || Object.keys(c.headers).length > 0; })) chapters = [];
    nameChapters(chapters);
    var hasMdl = chapters.some(function (c) { return !!c.mdlNode; });
    var gc = guessColor(chapters);
    return {
      chapters: chapters,
      title: courseTitle(chapters),
      guessedColor: gc.color,
      colorWhy: gc.why,
      hasMdl: hasMdl
    };
  }

  return { parse: parse, parseComment: parseComment, sanLine: sanLine, DEFAULT_FEN: DEFAULT_FEN, _fp: FP };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = PGNParser;

/* ===================================================================
   Repertoár – čo je správny ťah, línie na tréning a zásobník otázok
   =================================================================== */
var Repertoire = (function () {
  'use strict';

  var MAX_LINES = 3000;         // najviac línií z jednej kapitoly; pri prekročení tréning upozorní
  var BAD_STRICT = [2, 4];      // ?  ??
  var BAD_ALL = [2, 4, 6];      // ?  ??  ?!

  // pozícia bez počítadiel a bez poľa en passant (kvôli zámene ťahov)
  function posKey(fen) { var p = fen.split(' '); return p[0] + ' ' + p[1] + ' ' + p[2]; }
  function hasAny(a, list) { for (var i = 0; i < a.length; i++) if (list.indexOf(a[i]) >= 0) return true; return false; }
  /* kľúč pozície uzla – počíta sa raz a pamätá sa pri uzle (pri veľkom PGN sa pýta státisíckrát) */
  function nodeKey(n) { return n.pk || (n.pk = posKey(n.fen)); }

  function isChessable(data) {
    if (data.hasMdl) return true;
    return data.chapters.some(function (c) {
      return /chessable/i.test(c.headers.SourceTitle || '') || /chessable/i.test(c.headers.Site || '');
    });
  }

  /* Kapitola s mapou (názov sa začína slovom Mapa) je len prehľad ostatných kapitol: v Prehliadke áno, v tréningu nie.
     Súbor, v ktorom nie je nič iné, sa trénuje celý. */
  function isMap(data, ch) {
    if (!data._maps) {
      var maps = {}, n = 0;
      data.chapters.forEach(function (c) { if (/^\s*mapa(\s|:|$)/i.test(c.name || '')) { maps[c.index] = 1; n++; } });
      data._maps = n < data.chapters.length ? maps : {};
    }
    return !!data._maps[ch.index];
  }

  /* odtlačok kapitoly (vysvetlenie v stars.js) */
  var SKETCH_N = 32, SKETCH_MIN = 0.5;
  function keyHash(k) {
    var h = 2166136261, i;
    for (i = 0; i < k.length; i++) h = Math.imul(h ^ k.charCodeAt(i), 16777619);
    h ^= h >>> 16; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); h ^= h >>> 16;
    return h >>> 0;
  }
  function chapterSketch(c) {
    if (c.sketch) return c.sketch;
    var seen = {}, list = [];
    (function walk(n) { n.children.forEach(function (k) { if (!k.isNull) seen[keyHash(posKey(k.fen))] = 1; walk(k); }); })(c.root);
    for (var h in seen) list.push(+h);
    list.sort(function (a, b) { return a - b; });
    return c.sketch = list.slice(0, SKETCH_N).map(function (x) { return x.toString(36); }).join('.');
  }
  function sketchMatch(a, b) {
    if (a === b) return 1;
    var A = {}, B = {}, all = {}, both = 0, u;
    a.split('.').forEach(function (x) { A[x] = all[x] = 1; });
    b.split('.').forEach(function (x) { B[x] = all[x] = 1; });
    u = Object.keys(all).sort(function (x, y) { return parseInt(x, 36) - parseInt(y, 36); }).slice(0, SKETCH_N);
    u.forEach(function (x) { if (A[x] && B[x]) both++; });
    return both / u.length;
  }
  /* index: pozícia -> ťahy, ktoré z nej v PGN vychádzajú (zo všetkých kapitol) */
  function buildIndex(data) {
    var idx = {};
    data.chapters.forEach(function (ch) {
      (function walk(n) {
        n.children.forEach(function (c) {
          if (!c.isNull && !n.isNull) {
            var key = nodeKey(n);
            var e = idx[key] || (idx[key] = { key: key, moves: {} });
            var m = e.moves[c.uci];
            if (!m) m = e.moves[c.uci] = { uci: c.uci, san: c.san, main: false, side: false, nags: [], comments: [], color: c.color };
            if (c.depth === 0) m.main = true; else m.side = true;
            c.nags.forEach(function (x) { if (m.nags.indexOf(x) < 0) m.nags.push(x); });
            c.before.concat(c.after).forEach(function (t) { if (t && m.comments.indexOf(t) < 0) m.comments.push(t); });
          }
          walk(c);
        });
      })(ch.root);
    });
    return idx;
  }

  function isAccepted(m, chessable) {
    if (m.main) return chessable ? true : !hasAny(m.nags, BAD_STRICT);
    if (chessable) return false;                       // Chessable: podvarianty sú len vysvetlenia
    return !hasAny(m.nags, BAD_ALL);
  }

  function accepted(entry, chessable) {
    if (!entry) return [];
    return Object.keys(entry.moves).map(function (k) { return entry.moves[k]; })
      .filter(function (m) { return isAccepted(m, chessable); });
  }

  /* posúdenie zahraného ťahu: ok | side (len podvariant, skús znova) | bad | unknown */
  function classify(entry, uci, chessable) {
    var m = entry && entry.moves[uci];
    if (!m) return { kind: 'unknown' };
    if (isAccepted(m, chessable)) return { kind: 'ok', move: m };
    if (hasAny(m.nags, BAD_ALL)) return { kind: 'bad', move: m };
    if (chessable && !m.main) return { kind: 'side', move: m };
    return { kind: 'bad', move: m };
  }

  /* línie jednej kapitoly: Chessable = hlavný variant; inak každá súperova odbočka je línia */
  function chapterLines(ch, color, chessable, idx, maxLines) {
    if (chessable) return ch.mainline.length ? [ch.mainline.slice()] : [];
    var out = [], path = [];                                     // path = cesta od začiatku k uzlu; kopíruje sa až na konci línie
    (function rec(n) {
      if (out.length >= maxLines) { out.over = true; return; }   // kapitola má viac línií, než sa trénuje
      var kids = n.children, i, any = false;
      for (i = 0; i < kids.length && !any; i++) if (!kids[i].isNull) any = true;
      if (!any) { out.push(path.slice()); return; }
      var stm = n.color ? (n.color === 'w' ? 'b' : 'w') : n.fen.split(' ')[1];      // kto je v pozícii na ťahu
      if (stm === color) {
        var e = idx[nodeKey(n)], pick = null;
        for (i = 0; i < kids.length && !pick; i++) {
          if (kids[i].isNull) continue;
          var m = e && e.moves[kids[i].uci];
          if (m && isAccepted(m, false)) pick = kids[i];
        }
        if (!pick) { out.push(path.slice()); return; }
        path.push(pick); rec(pick); path.pop();
      } else {
        for (i = 0; i < kids.length; i++) {
          if (kids[i].isNull) continue;
          path.push(kids[i]); rec(kids[i]); path.pop();
        }
      }
    })(ch.root);
    return out;
  }

  /* zostavenie tréningu z vybraných kapitol a rozsahu ťahov */
  function build(data, opts) {
    var chessable = isChessable(data);
    var idx = data._idx || (data._idx = buildIndex(data));      // index závisí len od PGN, nie od nastavenia – stačí ho zostaviť raz
    var lines = [], capped = [];
    data.chapters.forEach(function (ch) {
      if (opts.selected.indexOf(ch.index) < 0 || isMap(data, ch)) return;
      var paths = chapterLines(ch, opts.color, chessable, idx, MAX_LINES);
      if (paths.over) capped.push(ch.index);
      paths.forEach(function (path, li) {
        var qStart = 0;
        if (opts.useMdl && ch.mdlNode) {
          var k = path.indexOf(ch.mdlNode);
          if (k >= 0) qStart = k;
        }
        var qs = [];
        for (var i = qStart; i < path.length; i++) {
          var nd = path[i];
          if (nd.color !== opts.color) continue;
          if (opts.mvFrom && nd.moveNumber < opts.mvFrom) continue;
          if (opts.mvTo && nd.moveNumber > opts.mvTo) continue;
          var e = idx[nodeKey(nd.parent)];
          var m = e && e.moves[nd.uci];
          if (!m || !isAccepted(m, chessable)) continue;
          qs.push(i);
        }
        if (!qs.length) return;
        lines.push({
          chapter: ch, nodes: path, questions: qs,
          startIdx: Math.max(-1, qs[0] - 2),
          lineNo: li + 1, lineCount: paths.length
        });
      });
    });
    // zásobník otázok pre náhodný výber (každá pozícia len raz)
    var seen = {}, pool = [];
    lines.forEach(function (L) {
      L.questions.forEach(function (i) {
        var key = nodeKey(L.nodes[i].parent);
        if (seen[key]) return;
        seen[key] = 1;
        pool.push({ line: L, i: i, key: key });
      });
    });
    var qCount = 0;
    lines.forEach(function (L) { qCount += L.questions.length; });
    return { chessable: chessable, index: idx, lines: lines, pool: pool, questionCount: qCount, capped: capped, maxLines: MAX_LINES };
  }

  /* Kontrola repertoára za farbu color, celý súbor:
     conflicts – pozície, kde sa hráčovi uznáva viac ťahov (hard = línie na rôznych miestach učia rôzne ťahy, inak len alternatíva),
     gaps – línie, ktoré sa končia ťahom súpera a hráčova odpoveď nie je nikde v súbore (pokračovanie v inej kapitole sa ráta),
     empty – kapitoly, z ktorých nevznikne žiadna otázka. */
  function check(data, color) {
    var chessable = isChessable(data), idx = data._idx || (data._idx = buildIndex(data));
    var taught = {}, order = [], where = {}, gaps = [], gapSeen = {}, empty = [];
    function stm(n) { return n.fen.split(' ')[1]; }
    data.chapters.forEach(function (ch) {
      var asked = 0;
      function end(n) {
        if (stm(n) !== color || !n.parent) return;
        var key = nodeKey(n), e = idx[key];
        if (gapSeen[key] || accepted(e, chessable).length) return;
        gapSeen[key] = 1;
        if (!new Chess(n.fen).moves().length) return;             // mat alebo pat – odpoveď netreba
        gaps.push({ ch: ch.index, node: n, marked: !!e && !chessable });
      }
      if (!isMap(data, ch)) (function walk(n) {
        var kids = n.children.filter(function (c) { return !c.isNull; });
        if (chessable) kids = kids.filter(function (c) { return ch.mainline.indexOf(c) >= 0; });
        if (!kids.length) { if (!n.isNull && !n.children.some(function (c) { return c.isNull; })) end(n); return; }
        if (stm(n) !== color) { kids.forEach(walk); return; }
        var key = nodeKey(n), e = idx[key], pick = null;
        kids.forEach(function (c) { if (!pick && e && e.moves[c.uci] && isAccepted(e.moves[c.uci], chessable)) pick = c; });
        if (!pick) { end(n); return; }
        asked++;
        if (!taught[key]) { taught[key] = {}; order.push(key); }
        if (!taught[key][pick.uci]) taught[key][pick.uci] = { node: pick, ch: ch.index };
        walk(pick);
      })(ch.root);
      if (!asked && !isMap(data, ch)) empty.push(ch.index);
      (function all(n) {                                          // prvý výskyt každého ťahu hráča v súbore
        n.children.forEach(function (c) {
          if (!c.isNull && c.color === color) { var k = nodeKey(n) + '|' + c.uci; if (!where[k]) where[k] = { node: c, ch: ch.index }; }
          all(c);
        });
      })(ch.root);
    });
    var conflicts = [];
    order.forEach(function (key) {
      var acc = accepted(idx[key], chessable);
      if (acc.length < 2) return;
      var t = taught[key], first = t[Object.keys(t)[0]];
      var moves = acc.map(function (m) { var w = t[m.uci] || where[key + '|' + m.uci]; return { uci: m.uci, node: w.node, ch: w.ch, taught: !!t[m.uci] }; });
      moves.sort(function (a, b) { return (b.taught - a.taught) || (a.ch - b.ch); });
      conflicts.push({ key: key, node: first.node.parent, ch: first.ch, moves: moves, hard: Object.keys(t).length > 1 });
    });
    return { conflicts: conflicts, gaps: gaps, empty: empty, chessable: chessable };
  }

  return { hash: keyHash, sketch: chapterSketch, sketchMatch: sketchMatch, SKETCH_MIN: SKETCH_MIN, posKey: posKey, isMap: isMap, check: check, build: build, classify: classify, accepted: accepted, isChessable: isChessable };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Repertoire;

/* ===================================================================
   Pokrok – úrovne 0–5 a opakovanie v intervaloch
   Záznam jednej pozície: { l: úroveň, d: kedy je na rade (ms), s: posledná odpoveď (ms),
                            n: počet odpovedí, e: počet chýb, le: posledná chyba (ms) }
   =================================================================== */
var Progress = (function () {
  'use strict';
  var DAY = 86400000;
  var INTERVAL_DAYS = [0, 1, 3, 7, 21, 60];   // úroveň 0 = ešte v tej istej relácii
  var FAST_MS = 15000;                         // správne do 15 s = úroveň +1
  var DROP = 2;                                // chyba alebo nápoveda = pokles o dve úrovne

  function intervalMs(level) { return INTERVAL_DAYS[level] * DAY; }

  /* je pozícia na rade do daného času (koniec dnešného dňa)? */
  function isDue(rec, until) { return !!rec && rec.d <= until; }

  /* zvládnutá = úroveň 3+ a nie je zabudnutá (po termíne najviac o dvojnásobok intervalu) */
  function isMastered(rec, now) {
    if (!rec || rec.l < 3) return false;
    return now - rec.d <= 2 * intervalMs(rec.l);
  }

  /* výsledok odpovede: 'ok' (prvý pokus), 'ok2', 'hint', 'bad', 'learn' (len ukázaný ťah) */
  /* fastMs = čas na ťah z nastavenia (15, 30 alebo 60 s); bez neho platí FAST_MS */
  function apply(rec, result, now, ms, endOfDay, fastMs) {
    var r = rec ? { l: rec.l, d: rec.d, s: rec.s, n: rec.n, e: rec.e, le: rec.le || 0 }
                : { l: 0, d: now, s: 0, n: 0, e: 0, le: 0 };
    if (rec && rec.z) r.z = rec.z;
    var before = rec ? rec.l : 0;
    if (result === 'learn') {
      if (!rec) r.s = now;
      return { rec: r, change: 0, isNew: !rec };
    }
    r.n++; r.s = now;
    if (result === 'ok') {
      var due = !rec || rec.d <= endOfDay;
      if (due) {
        // oprava v deň chyby len potvrdí zníženú úroveň; z úrovne 0 sa postupuje na 1 ako pri novom ťahu
        var fixToday = !!rec && rec.le > endOfDay - DAY && rec.l >= 1;
        if (!fixToday && ms <= (fastMs || FAST_MS)) r.l = Math.min(5, r.l + 1);
        r.d = now + intervalMs(r.l);
      }
    } else {
      r.e++; r.le = now;
      r.l = Math.max(0, r.l - DROP); r.d = now;          // na rade hneď – zopakuje sa ešte v tej istej relácii
    }
    return { rec: r, change: r.l - before, isNew: !rec };
  }

  /* Rozhoduje pri tejto pozícii čas odpovede? Len vtedy, keď by rýchla správna odpoveď zvýšila úroveň:
     pozícia je na rade, nie je to oprava v deň chyby a úroveň ešte nie je najvyššia. (Tie isté podmienky ako v apply.) */
  function timeCounts(rec, endOfDay) {
    if (!rec) return true;
    if (rec.d > endOfDay) return false;
    if (rec.le > endOfDay - DAY && rec.l >= 1) return false;
    return rec.l < 5;
  }

  /* Váha pozície pri výbere slabých miest: čím nižšia úroveň a čím väčší podiel chýb, tým častejšie príde.
     Nová pozícia je uprostred, zabudnutá (dlho po termíne) sa ráta ako úroveň 2, chyby váhu zvýšia najviac trojnásobne. */
  var WEIGHTS = [6, 5, 4, 2, 1.5, 1], WEIGHT_NEW = 3, WEIGHT_WEAK = 4;
  function weight(rec, now) {
    if (!rec) return WEIGHT_NEW;
    var l = rec.l >= 3 && !isMastered(rec, now) ? 2 : rec.l;
    return WEIGHTS[l] * (1 + (rec.n ? 2 * Math.min(1, rec.e / rec.n) : 0));
  }
  function isWeak(rec, now) { return !!rec && weight(rec, now) >= WEIGHT_WEAK; }

  /* súhrn pre množinu pozícií */
  function summarize(keys, recs, now) {
    var s = { total: 0, mastered: 0, seen: 0, fresh: 0, levels: [0, 0, 0, 0, 0, 0] };
    keys.forEach(function (k) {
      s.total++;
      var r = recs[k];
      if (!r) { s.fresh++; return; }
      s.seen++;
      s.levels[r.l]++;
      if (isMastered(r, now)) s.mastered++;
    });
    s.pct = s.total ? Math.round(100 * s.mastered / s.total) : 0;
    s.cls = !s.seen ? 'none' : (s.pct >= 80 ? 'good' : (s.pct >= 40 ? 'mid' : 'low'));
    return s;
  }

  return { DAY: DAY, INTERVAL_DAYS: INTERVAL_DAYS, FAST_MS: FAST_MS, DROP: DROP, isDue: isDue, isMastered: isMastered,
    apply: apply, summarize: summarize, intervalMs: intervalMs, timeCounts: timeCounts, weight: weight, isWeak: isWeak };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Progress;

/* ===================================================================
   Motor – Stockfish 19 lite (jedno vlákno) vložený priamo v tomto súbore.
   Stockfish: (c) The Stockfish developers, licencia GPLv3,
   zdrojový kód: https://github.com/official-stockfish/Stockfish
   Stockfish.js (WASM): Nathan Rugg, licencia GPLv3, https://github.com/nmrugg/stockfish.js
   Motor beží vo Web Workeri; súbor WASM sa mu podá z pamäte, takže stačí otvoriť HTML zo zložky.
   =================================================================== */
var Engine = (function () {
  'use strict';
  var w = null, state = 'off', jobs = [], cur = null, listeners = [], failMsg = '', slowTimer = null;
  var SLOW_MSG = 'motor sa nenačítal včas';

  function notify() { listeners.forEach(function (f) { try { f(state, failMsg); } catch (e) { /* nič */ } }); }
  function onState(f) { listeners.push(f); f(state, failMsg); }
  function fail(msg) {
    state = 'failed'; failMsg = msg || 'neznáma chyba';
    jobs.forEach(function (j) { j.resolve(null); }); jobs = [];
    if (cur) { cur.resolve(null); cur = null; }
    notify();
  }

  /* Spustí motor. Po zlyhaní ho spustí znova (napr. tlačidlo Skúsiť znova, zapnutie analýzy, začiatok tréningu). */
  function init() {
    if (w && state !== 'failed') return;
    if (w) { try { w.terminate(); } catch (e) { /* nič */ } w = null; }
    failMsg = '';
    try {
      if (window.OTV && window.OTV.motor) {                      // web: motor je samostatný súbor vedľa stránky (wasm si načíta sám)
        w = new Worker(window.OTV.motor);
        start(90000);
        return;
      }
      var wasm = document.getElementById('sfWasm'), js = document.getElementById('sfJs');
      if (!wasm || !js) { fail('motor nie je v súbore'); return; }
      var prefix = '(function(){var s=atob(self.__SFB64);self.__SFB64=null;var u=new Uint8Array(s.length);' +
        'for(var i=0;i<s.length;i++)u[i]=s.charCodeAt(i);' +
        'self.fetch=function(){return Promise.resolve(new Response(u,{status:200,headers:{"Content-Type":"application/wasm"}}));};})();\n';
      var src = 'self.__SFB64="' + wasm.textContent.replace(/\s+/g, '') + '";\n' + prefix + js.textContent;
      w = new Worker(URL.createObjectURL(new Blob([src], { type: 'application/javascript' })));
      start(30000);
    } catch (e) { fail(e.message); }
  }
  function start(limit) {
      state = 'loading'; notify();
      w.onmessage = onMsg;
      w.onerror = function (e) { fail(e && e.message ? e.message : 'motor sa nespustil'); };
      w.postMessage('uci');
      w.postMessage('setoption name Hash value 32');
      w.postMessage('isready');
      clearTimeout(slowTimer);
      slowTimer = setTimeout(function () { if (state === 'loading') fail(SLOW_MSG); }, limit);   // neskorá odpoveď motora sa ešte prijme (onMsg)
  }

  function onMsg(e) {
    var line = String(e.data);
    if (state === 'loading' || (state === 'failed' && failMsg === SLOW_MSG)) {
      if (line === 'readyok') { clearTimeout(slowTimer); state = 'ready'; failMsg = ''; notify(); pump(); }   // aj po limite – počítač bol len pomalý
      return;
    }
    if (!cur) return;
    if (line.indexOf('info ') === 0) parseInfo(line, cur);
    else if (line.indexOf('bestmove') === 0) {
      var c = cur; cur = null;
      var best = line.split(/\s+/)[1];
      c.resolve(c.cancelled ? null : { best: best && best !== '(none)' ? best : null, lines: c.lines, main: c.lines[1] || null });
      pump();
    }
  }

  function parseInfo(line, job) {
    var sc = / score (cp|mate) (-?\d+)( lowerbound| upperbound)?/.exec(line);
    if (!sc || sc[3]) return;
    var d = / depth (\d+)/.exec(line), pv = / pv (.+)$/.exec(line), mp = / multipv (\d+)/.exec(line);
    var k = mp ? +mp[1] : 1, v = +sc[2];
    var cp = sc[1] === 'cp' ? v : (v > 0 ? 10000 - 10 * v : -10000 - 10 * v);
    job.lines[k] = { cp: cp, mate: sc[1] === 'mate' ? v : null, pv: pv ? pv[1].trim().split(/\s+/) : [], depth: d ? +d[1] : 0 };
    if (job.onInfo) job.onInfo(job.lines, k, job.lines[k].depth);
  }

  /* opts: depth, movetime, searchmoves [uci], multipv, elo (obmedzená sila), front (prednostne), onInfo */
  function go(fen, opts) {
    opts = opts || {};
    return new Promise(function (resolve) {
      if (state === 'failed') { resolve(null); return; }
      var job = { fen: fen, opts: opts, resolve: resolve, lines: {}, onInfo: opts.onInfo };
      if (opts.handle) {
        opts.handle.cancel = function () {
          var i = jobs.indexOf(job);
          if (i >= 0) { jobs.splice(i, 1); resolve(null); return; }
          if (cur === job && !job.cancelled) { job.cancelled = true; try { w.postMessage('stop'); } catch (e) { /* nič */ } }
        };
      }
      if (opts.front) jobs.unshift(job); else jobs.push(job);
      if (state === 'off') init();
      pump();
    });
  }

  function pump() {
    if (state !== 'ready' || cur || !jobs.length) return;
    cur = jobs.shift();
    var o = cur.opts;
    w.postMessage('setoption name MultiPV value ' + (o.multipv || 1));
    w.postMessage('setoption name UCI_LimitStrength value ' + (o.elo ? 'true' : 'false'));
    if (o.elo) w.postMessage('setoption name UCI_Elo value ' + o.elo);
    w.postMessage('position fen ' + cur.fen);
    var g = 'go';
    if (o.depth) g += ' depth ' + o.depth;
    if (o.movetime) g += ' movetime ' + o.movetime;
    if (!o.depth && !o.movetime) g += ' depth 14';
    if (o.searchmoves && o.searchmoves.length) g += ' searchmoves ' + o.searchmoves.join(' ');   // musí byť posledné
    w.postMessage(g);
  }

  /* zrušiť všetky čakajúce úlohy aj bežiaci výpočet */
  function stopAll() {
    jobs.forEach(function (j) { j.resolve(null); });
    jobs = [];
    if (cur) { cur.cancelled = true; try { w.postMessage('stop'); } catch (e) { /* nič */ } }
  }

  /* hodnotenie z pohľadu bieleho (cp) zo skóre strany na ťahu */
  function whitePov(cp, fen) { return fen.split(' ')[1] === 'w' ? cp : -cp; }

  return { init: init, go: go, stopAll: stopAll, onState: onState, whitePov: whitePov, state: function () { return state; } };
})();


/* Spustí program. Stránka ho zavolá až po overení prihlásenia a prístupu. */
function OtvoreniaStart() {
/* ===================================================================
   Tréning otvorenia – krok 1: načítanie PGN, prehliadka, výber rozsahu
   =================================================================== */
(function () {
  'use strict';

  var APP_VERSION = 'verzia 4.3 · 26. 12. 2026';                        // dopĺňa sa pri zostavení súboru (číslo verzie · dátum)

  /* ---------- neočakávaná chyba: krátke hlásenie s textom, ktorý sa dá poslať ďalej ---------- */
  var crashShown = false;
  function showCrash(msg, where) {
    if (crashShown) return;
    crashShown = true;
    var el = document.createElement('div');
    el.className = 'crash';
    var txt = 'Tréning otvorenia ' + APP_VERSION + ' | ' + msg + (where ? ' | ' + where : '');
    el.innerHTML = '<div><b>V programe nastala neočakávaná chyba.</b> Odpovede a pokrok sú uložené. Obnov stránku klávesom F5. ' +
      'Ak sa chyba zopakuje, pošli tento text:</div><code></code><button class="btn small">Zavrieť</button>';
    el.querySelector('code').textContent = txt;
    el.querySelector('button').addEventListener('click', function () { el.remove(); });
    document.body.appendChild(el);
  }
  window.addEventListener('error', function (e) {
    if (!e || !e.message) return;                                        // chyba načítania obrázka a pod. sem nepatrí
    if (e.filename && /^(chrome|moz|safari)-extension:/.test(e.filename)) return;   // chyba doplnku prehliadača
    showCrash(e.message, 'riadok ' + (e.lineno || '?') + ':' + (e.colno || '?'));
  });
  window.addEventListener('unhandledrejection', function (e) {
    var r = e && e.reason;
    showCrash(String(r && r.message ? r.message : r), 'úloha na pozadí');
  });

  /* Ten istý program beží ako samostatný súbor aj ako stránka na sachovytrening.eu (otvorenia.html). Na webe mu stránka
     odovzdá OTV = { user, admin, rep: { kluc, nazov }, pgn (sľub s textom), opakovat, motor }; pokrok je potom v prehliadači oddelený pre každého používateľa. */
  var OWN = window.OTV && window.OTV.own ? window.OTV : null;     // vlastné otvorenia: beží ako samostatný súbor, na server ide len deň, počet odpovedí a body (own.js)
  var WEB = window.OTV && !OWN ? window.OTV : null;
  var KEYS = OWN ? 'otvorenia.' + OWN.user + '.vlastne.' : WEB ? 'otvorenia.' + WEB.user + '.' : 'treningOtvorenia.';
  function repName() { return WEB ? WEB.rep.nazov : S.fileName; }
  var STORE = KEYS + 'v1';
  var SK = { K: 'K', Q: 'D', R: 'V', B: 'S', N: 'J' };
  var NAG = { 1: '!', 2: '?', 3: '!!', 4: '??', 5: '!?', 6: '?!', 7: '\u25A1', 10: '=', 13: '\u221E', 14: '\u2A72', 15: '\u2A71',
    16: '\u00B1', 17: '\u2213', 18: '+\u2212', 19: '\u2212+', 22: '\u2A00', 23: '\u2A00', 32: '\u27F3', 33: '\u27F3', 36: '\u2191', 37: '\u2191',
    40: '\u2192', 41: '\u2192', 44: '=\u221E', 45: '=\u221E', 132: '\u21C6', 133: '\u21C6', 138: '\u2295', 139: '\u2295', 140: '\u2206', 146: 'N' };
  var ARROW_COL = { G: '#15781B', R: '#882020', Y: '#e68f00', B: '#003088', V: '#7a1fa2', Q: '#8a8278' };   // V = ťah, ktorý treba zahrať
  var PIECE = { p: 'P', n: 'N', b: 'B', r: 'R', q: 'Q', k: 'K' };

  var S = {
    data: null, pgnText: '', fileName: '',
    byId: {}, chapter: null, node: null,
    mode: 'chapter', trie: null, tById: {}, tnode: null,
    tempFen: null, tab: 'notation',
    settings: {
      color: 'w', flip: false, notation: 'sk', showComments: true,
      mvFrom: null, mvTo: null, useMdl: true, selected: [], chapter: 1,
      rewind: true, lineOrder: 'seq', skipShared: true, qCount: 20, pick: 'weak', newLines: 1,
      engineJudge: true, sparStart: 'end', sparLen: 10, sparElo: 1700, sparSurprise: false, sprintSecs: 60,
      anaDepth: 20, anaOn: false, unlock: false, chooseVar: true, blind: false, learnSkip: true, fastSecs: 30, series: 1, moreOpen: false,
      reviewMax: 50, timeBar: true
    }
  };

  /* ---------- pomocné ---------- */
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function dispSan(san) {
    if (!san) return '';
    if (san === '--') return '\u2014';
    if (S.settings.notation !== 'sk') return san;
    if (/^O-O/.test(san)) return san.replace('O-O-O', '0-0-0').replace('O-O', '0-0');
    return san.replace(/^[KQRBN]/, function (p) { return SK[p]; })
      .replace(/=([QRBN])/, function (_, p) { return '=' + SK[p]; });
  }
  function dispText(s) {
    if (S.settings.notation !== 'sk') return s;
    return s.replace(/(^|[\s.(\u201e\u2013])([KQRBN])(?=[a-h]?[1-8]?x?[a-h][1-8])/g, function (_, pre, p) { return pre + SK[p]; })
      .replace(/O-O-O/g, '0-0-0').replace(/O-O/g, '0-0');
  }
  function moveLabel(n, forceNum) {
    if (!n || !n.san) return '';
    var num = n.color === 'w' ? n.moveNumber + '.' : (forceNum ? n.moveNumber + '...' : '');
    return num + dispSan(n.san);
  }
  function nagHtml(nags) {
    var a = '', b = '';
    nags.forEach(function (x) {
      if (x >= 1 && x <= 7) a += NAG[x] || '';
      else if (NAG[x]) b += ' ' + NAG[x];
    });
    return (a ? '<span class="nag">' + a + '</span>' : '') + (b ? '<span class="nag">' + b + '</span>' : '');
  }
  function fmtComment(t) {
    return esc(dispText(t))
      .replace(/@@StartFEN@@(.*?)@@EndFEN@@/g, function (_, fen) {
        return '<span class="fenlink" data-fen="' + fen.trim() + '" title="Ukázať pozíciu na šachovnici">[pozícia]</span>';
      })
      .replace(/\n\n/g, '<br>');
  }
  function sideName(c) { return c === 'w' ? 'biely' : 'čierny'; }
  function orientation() {
    var c = S.settings.color;
    return S.settings.flip ? (c === 'w' ? 'b' : 'w') : c;
  }
  function hidden(n) {
    return !!(n && n.parent && S.settings.mvTo && validRange() && n.moveNumber > S.settings.mvTo);
  }
  function isPre(n) {
    return !!(S.settings.mvFrom && n.moveNumber < S.settings.mvFrom);
  }
  function validRange() {
    var a = S.settings.mvFrom, b = S.settings.mvTo;
    return !(a && b && b < a);
  }
  function chapters() { return S.data ? S.data.chapters : []; }
  function isMapCh(c) { return Repertoire.isMap(S.data, c); }                       // mapa repertoáru: len na prehliadanie
  function trainable() { return chapters().filter(function (c) { return !isMapCh(c); }); }
  /* základ: kapitola so značkou [Zaklad "1"] v hlavičke PGN (na veľkosti písmen nezáleží; prázdna hodnota, 0, - a ? značka nie je) */
  function isBaseCh(c) {
    if (c.base === undefined) {
      c.base = Object.keys(c.headers).some(function (k) { return k.toLowerCase() === 'zaklad' && !/^\s*(0|-|\?*)\s*$/.test(c.headers[k]); });
    }
    return c.base;
  }
  function baseList() { return trainable().filter(isBaseCh).map(function (c) { return c.index; }); }
  function isSelected(i) { return S.settings.selected.indexOf(i) >= 0; }
  function selectedChapters() {
    return chapters().filter(function (c) { return isSelected(c.index); });
  }

  /* ---------- ukladanie ---------- */
  /* Nastavenie a názov otvoreného súboru sú v jednom zázname. Text súboru je od verzie 1.7 v knižnici (každý súbor
     pod vlastným kľúčom) a zapisuje sa len pri načítaní súboru (withText), nie pri každej zmene nastavenia. */
  function save(withText) {
    try { localStorage.setItem(STORE, JSON.stringify({ settings: S.settings, fileName: S.fileName })); } catch (e) { /* nič */ }
    libTouch(withText === true);
    if (WEB) sySettings();
  }
  function loadStore() {
    try { return JSON.parse(localStorage.getItem(STORE) || 'null'); } catch (e) { return null; }
  }

  /* ---------- načítanie súboru ---------- */
  function readFile(file) {
    var fr = new FileReader();
    fr.onload = function () {
      var buf = fr.result, text, u = new Uint8Array(buf), enc = null;
      /* UTF-16 (napr. „Unicode“ z Poznámkového bloku): podľa značky na začiatku alebo podľa nulových bajtov */
      if (u.length >= 2 && u[0] === 0xFF && u[1] === 0xFE) enc = 'utf-16le';
      else if (u.length >= 2 && u[0] === 0xFE && u[1] === 0xFF) enc = 'utf-16be';
      else if (u.length >= 4 && u[0] !== 0 && u[1] === 0 && u[2] !== 0 && u[3] === 0) enc = 'utf-16le';
      else if (u.length >= 4 && u[0] === 0 && u[1] !== 0 && u[2] === 0 && u[3] !== 0) enc = 'utf-16be';
      if (enc) text = new TextDecoder(enc).decode(buf);
      else {
        try { text = new TextDecoder('utf-8', { fatal: true }).decode(buf); }
        catch (e) { text = new TextDecoder('windows-1250').decode(buf); }
      }
      loadPgnShown(text, file.name, true);
    };
    fr.readAsArrayBuffer(file);
  }

  /* Veľký súbor sa číta aj sekundu a okno pritom nereaguje. Program to preto najprv oznámi v hlavičke a až potom číta.
     Menší súbor je načítaný skôr, než by sa oznam dal prečítať – tam by len bliklo. */
  var BIG_PGN = 250000;                                  // počet znakov
  function loadPgnShown(text, name, isNew, review) {
    function load() { loadPgn(text, name, isNew); if (OWN) owLoaded(review); if (review && S.fileName === name) setMode('review'); }
    if (text.length < BIG_PGN) { load(); return; }
    var info = $('fileInfo'), was = info.innerHTML, note = 'Načítavam <b>' + esc(name) + '</b>\u2026';
    info.innerHTML = note; note = info.innerHTML;
    var tip = document.createElement('div');             // v úzkom okne je v hlavičke málo miesta, preto aj oznam pod ňou
    tip.className = 'toast show';
    tip.textContent = 'Načítavam ' + name + '\u2026';
    $('toasts').appendChild(tip);
    document.body.classList.add('busy');
    setTimeout(function () {
      try { load(); }
      finally {
        document.body.classList.remove('busy');
        tip.remove();
        if (info.innerHTML === note) info.innerHTML = was;   // súbor sa nenačítal (nie je to PGN) – vráti sa pôvodný text
      }
    }, 40);
  }

  function loadPgn(text, name, isNew) {
    var data, t0 = Date.now(), t1;
    try { data = PGNParser.parse(text); }
    catch (e) { alert('PGN sa nepodarilo prečítať: ' + e.message); return; }
    t1 = Date.now();
    if (!data.chapters.length) { alert('V súbore sa nenašla žiadna partia. Skontroluj, či je to súbor PGN.'); return; }
    var sameFile = name === S.fileName;
    if (isNew && !sameFile) libRename(data, name);
    var wasAll = sameFile && !!S.data && S.settings.selected.length === trainable().length;      // vybrané boli všetky: aj nové kapitoly novej verzie súboru
    S.data = data; S.pgnText = text; S.fileName = name;
    progressDataChanged();
    S.byId = {};
    data.chapters.forEach(function (c) {
      (function walk(n) { S.byId[n.id] = n; n.children.forEach(walk); })(c.root);
    });
    examAlign();
    var all = trainable().map(function (c) { return c.index; });
    var st = S.settings, colorNote = '';
    var savedColor = fileColor();                          // farba zapamätaná pre tento súbor
    if (isNew && !sameFile) {
      if (savedColor) st.color = savedColor;
      else {
        st.color = WEB && WEB.rep.farba || data.guessedColor;    // na webe farbu určil admin pri nahratí
        if (data.colorWhy) {                               // farbu určil program – povie to a zapamätá si ju
          var blk = st.color === 'b';
          colorNote = 'Hráš za ' + (blk ? 'čierneho' : 'bieleho') + ' – ' +
            (data.colorWhy === 'branch' ? 'v PGN sa vetví ' + (blk ? 'biely' : 'čierny') + ', teda súper' : 'podľa hlavičky v PGN') +
            '. Farbu zmeníš vľavo v nastavení a program si ju pre tento súbor zapamätá.';
        }
      }
      st.flip = false;
      st.selected = all; st.chapter = 1;
      st.mvFrom = null; st.mvTo = null;
      st.useMdl = data.hasMdl;
    } else {
      st.selected = wasAll ? all : st.selected.filter(function (i) { return all.indexOf(i) >= 0; });
      if (st.chapter < 1 || st.chapter > data.chapters.length) st.chapter = 1;
      if (!isNew && savedColor) st.color = savedColor;      // otvorenie programu: farba podľa súboru
    }
    var n = data.chapters.length;
    $('chFrom').value = st.selected.length ? Math.min.apply(null, st.selected) : 1;
    $('chTo').value = st.selected.length ? Math.max.apply(null, st.selected) : n;
    $('chFrom').max = n; $('chTo').max = n;
    $('mdlRow').hidden = !data.hasMdl;

    var errs = 0;
    data.chapters.forEach(function (c) { errs += c.errors.length; });
    $('fileInfo').innerHTML = '<b>' + esc(repName()) + '</b>' + (data.title && !WEB ? ' · ' + esc(data.title) : '') +
      ' · ' + n + ' ' + (n === 1 ? 'kapitola' : (n < 5 ? 'kapitoly' : 'kapitol'));
    if (!WEB) $('fileInfo').title = name + (data.title ? ' · ' + data.title : '') + ' – kliknutím otvoríš Knižnicu';     // v úzkej hlavičke sa názov skráti, celý je tu
    $('warnBtn').hidden = !errs;
    $('warnBtn').textContent = 'Upozornenia (' + errs + ')';

    syncSettingsUI();
    renderChapterList();
    openChapter(st.chapter);
    if (S.tab === 'tree') renderTree();
    if (S.tab === 'check') renderCheck();
    if (T.mode !== 'view') { stopSession(); renderSetup(); }
    if (S.tab === 'progress' && T.mode === 'view') renderProgressTab();
    if (S.tab === 'today' && T.mode === 'view') renderToday();
    updateReviewBadge();
    S.tellStore = isNew;
    save(isNew || S.forceStore === true || !libHas(name));   // text súboru do knižnice: nový súbor, prechod zo staršej verzie alebo ešte neuložený
    S.forceStore = false;
    if (!WEB) updateLibBadge(true);                        // otvorený je iný repertoár: súčet za ostatné treba spočítať znova
    libHide();
    if (colorNote) { rememberColor(); if (!WEB) toast(colorNote, 9000); }
    S.loadMs = { parse: t1 - t0, all: Date.now() - t0 };       // ako dlho trvalo načítanie (čítanie PGN, všetko spolu) – pre testy
  }

  /* ---------- nastavenie ---------- */
  function syncSettingsUI() {
    var st = S.settings;
    Array.prototype.forEach.call($('colorSeg').children, function (b) { b.classList.toggle('on', b.dataset.v === st.color); });
    Array.prototype.forEach.call($('notSeg').children, function (b) { b.classList.toggle('on', b.dataset.v === st.notation); });
    Array.prototype.forEach.call($('fastSeg').children, function (b) { b.classList.toggle('on', +b.dataset.v === st.fastSecs); });
    $('mvFrom').value = st.mvFrom || '';
    $('mvTo').value = st.mvTo || '';
    $('rangeHint').hidden = !(st.mvFrom || st.mvTo);       // vysvetlenie rozsahu je vidno, len keď je rozsah zadaný
    /* zriedkavé voľby sú zbalené pod „Viac nastavení“; vedľa tlačidla je ich krátky súhrn */
    $('moreBox').hidden = !st.moreOpen;
    $('setPanel').classList.toggle('collapsed', !st.moreOpen);
    $('moreBtn').setAttribute('aria-expanded', st.moreOpen ? 'true' : 'false');
    $('moreLbl').textContent = st.moreOpen ? 'Menej nastavení' : 'Viac nastavení';
    $('moreSum').textContent = st.moreOpen ? '' : 'čas ' + st.fastSecs + ' s · ' + (st.notation === 'sk' ? 'K D V S J' : 'K Q R B N');
    $('useMdl').checked = !!st.useMdl;
    $('showComments').checked = !!st.showComments;
    $('showTimeBar').checked = !!st.timeBar;
    $('chooseVar').checked = !!st.chooseVar;
    var bad = !validRange();
    $('mvFrom').classList.toggle('bad', bad);
    $('mvTo').classList.toggle('bad', bad);
  }

  function applyRangeChange() {
    if (S.chapter && S.node) {
      while (S.node.parent && hidden(S.node)) S.node = S.node.parent;
    }
    if (S.tnode) {
      while (S.tnode.parent && hidden(S.tnode)) S.tnode = S.tnode.parent;
    }
    renderNotation();
    if (S.tab === 'tree') renderTree();
    if (S.tab === 'check') renderCheck();
    showPosition();
    trainSettingsChanged();
    save();
  }

  /* ---------- zoznam kapitol ---------- */
  function renderChapterList() {
    var lk = S.data ? lockedSet() : {}, ul = $('chapterList');
    var rows = chapters().map(function (c) {
      var sel = isSelected(c.index), map = isMapCh(c), name = dispText(c.name);
      return { i: c.index, sel: sel, name: name, nm: esc(name) + (!map && isBaseCh(c) ? ' <span class="base-tag" title="Kapitola patrí do základu repertoára">základ</span>' : ''),
        cls: (S.chapter && S.chapter.index === c.index ? 'active' : '') + (map ? ' map' : (sel ? '' : ' off')) + (lk[c.index] ? ' locked' : ''),
        len: ((map ? 'prehliadka' : chapterBadge(c, lk)) || c.lastMoveNumber + '. ť.') + (c.errors.length ? ' <span class="err" title="Pri čítaní kapitoly sú upozornenia">!</span>' : '') };
    });
    /* Ten istý súbor ako naposledy: riadky zostanú a zmení sa len to, čo sa zmenilo. Keby sa zoznam postavil nanovo medzi
       stlačením a pustením myši (pri kliknutí sa práve ukladá rozsah Kapitoly od–do), kliknutie na kapitolu by sa stratilo. */
    var kids = ul.children;
    if (ul._data === S.data && kids.length === rows.length) {
      rows.forEach(function (r, k) {
        var li = kids[k], cb = li.children[0], nm = li.children[2], ln = li.children[3];
        li.className = r.cls;
        if (cb.checked !== r.sel) cb.checked = r.sel;
        if (li._nm !== r.nm) { nm.innerHTML = r.nm; nm.title = r.name; li._nm = r.nm; }
        if (li._len !== r.len) { ln.innerHTML = r.len; li._len = r.len; }
      });
    } else {
      ul.innerHTML = rows.map(function (r) {
        return '<li data-i="' + r.i + '" class="' + r.cls + '">' +
          '<input type="checkbox"' + (r.sel ? ' checked' : '') + ' title="Zaradiť kapitolu do tréningu">' +
          '<span class="num">' + r.i + '</span>' +
          '<span class="nm" title="' + esc(r.name) + '">' + r.nm + '</span>' +
          '<span class="len">' + r.len + '</span></li>';
      }).join('');
      rows.forEach(function (r, k) { kids[k]._len = r.len; kids[k]._nm = r.nm; });
      ul._data = S.data;
    }
    var base = S.data ? baseList() : [], bb = $('selBase');
    bb.hidden = !base.length;
    bb.textContent = 'Základ (' + base.length + ')';
    bb.classList.toggle('on', !!base.length && base.join() === S.settings.selected.join());
    $('selCount').textContent = S.data ? S.settings.selected.length + ' / ' + trainable().length + ' vybraných' : '';
  }

  function setSelected(list) {
    var ok = trainable().map(function (c) { return c.index; });
    S.settings.selected = list.filter(function (i) { return ok.indexOf(i) >= 0; }).sort(function (a, b) { return a - b; });
    renderChapterList();
    if (S.tab === 'tree') renderTree();
    if (S.tab === 'check') renderCheck();
    trainSettingsChanged();
    save();
  }

  function showChapterRange() {                          // polia od – do ukazujú prvú a poslednú vybranú kapitolu
    var s = S.settings.selected;
    if (s.length) { $('chFrom').value = s[0]; $('chTo').value = s[s.length - 1]; }
  }

  /* ---------- otvorenie kapitoly ---------- */
  function startNode(ch) {
    var st = S.settings, n = ch.root;
    if (st.useMdl && ch.mdlNode) {
      var m = ch.mdlNode;
      n = m.parent || ch.root;
      if (n.parent && n.color !== m.color) n = n.parent;     // pozícia pred súperovým odbočením
    } else if (st.mvFrom && st.mvFrom > 1) {
      while (n.children.length && n.children[0].depth === 0 && n.children[0].moveNumber < st.mvFrom) n = n.children[0];
    }
    while (n.parent && hidden(n)) n = n.parent;
    return n;
  }

  function openChapter(i, atNode, keepTab) {
    var ch = chapters()[i - 1];
    if (!ch) return;
    S.chapter = ch;
    S.mode = 'chapter';
    S.tempFen = null;
    exitTrial();
    S.node = atNode || startNode(ch);
    S.settings.chapter = i;
    if (!keepTab && S.tab !== 'notation' && T.mode === 'view') switchTab('notation');
    Array.prototype.forEach.call($('chapterList').children, function (li) {
      li.classList.toggle('active', +li.dataset.i === i);
    });
    var act = $('chapterList').querySelector('li.active');
    if (act) scrollIntoPanel(act, $('chapterList'));
    renderNotation();
    showPosition();
    save();
  }

  /* ---------- notácia ---------- */
  function moveHtml(n, needNum) {
    var cls = 'mv' + (isPre(n) ? ' pre' : '');
    var mdl = (n.mdl === 32768 && n.depth === 0)
      ? '<span class="mdl" title="Tu začína nový úsek kapitoly (značka z Chessable)">\u25C6</span>' : '';
    return '<span class="' + cls + '" data-id="' + n.id + '">' + moveLabel(n, needNum) + nagHtml(n.nags) + '</span>' + mdl;
  }

  function writeLine(n, level) {
    var out = '', needNum = true, showC = S.settings.showComments;
    while (n) {
      if (hidden(n)) {
        out += level === 0
          ? ' <span class="cut">\u2026 ďalej skryté (limit: ' + S.settings.mvTo + '. ťah)</span>'
          : ' <span class="cut">\u2026</span>';
        break;
      }
      if (showC && n.before.length) {
        out += ' <span class="cm before">' + n.before.map(fmtComment).join(' ') + '</span>';
        needNum = true;
      }
      out += ' ' + moveHtml(n, needNum);
      needNum = false;
      if (showC && n.after.length) {
        out += ' <span class="cm">' + n.after.map(fmtComment).join(' ') + '</span>';
        needNum = true;
      }
      var sibs = n.parent.children;
      if (sibs[0] === n && sibs.length > 1) {
        for (var k = 1; k < sibs.length; k++) {
          var v = sibs[k];
          if (hidden(v)) continue;
          if (level === 0) out += '<div class="var block">' + writeLine(v, 1) + '</div>';
          else out += ' <span class="var inline">(' + writeLine(v, level + 1).replace(/^\s+/, '') + ')</span>';
        }
        needNum = true;
      }
      n = n.children[0];
    }
    return out;
  }

  function renderNotation() {
    var ch = S.chapter;
    if (!ch) return;
    var sub = [];
    if (S.data.title) sub.push(esc(S.data.title));
    sub.push('hlavný variant do ' + ch.lastMoveNumber + '. ťahu');
    sub.push(ch.moveCount + ' ťahov s podvariantmi');
    if (S.settings.mvTo && validRange()) sub.push('prehrávanie po ' + S.settings.mvTo + '. ťah');
    if (isMapCh(ch)) sub.push('len na prehliadanie, netrénuje sa');
    var h = '<div class="chap-head">Kapitola ' + ch.index + ' · ' + esc(dispText(ch.name)) + '</div>' +
      '<div class="chap-sub">' + sub.join(' · ') + '</div>';
    var cst = chapterStars(ch.index);
    if (cst) {
      var clk = !!lockedSet()[ch.index];
      h += '<div class="chap-exam">' + starsHtml(cst) + ' <button class="btn small" id="examHere" data-ch="' + ch.index + '"' + (clk ? ' disabled title="Kapitola je zamknutá"' : '') +
        '>' + (cst.exam ? 'Skúška kapitoly znova' : 'Skúška kapitoly') + '</button></div>';
    }
    if (S.settings.showComments && ch.root.intro.length) {
      h += '<div class="intro">' + ch.root.intro.map(fmtComment).join('<br>') + '</div>';
    }
    if (ch.root.children.length) h += '<div class="line">' + writeLine(ch.root.children[0], 0) + '</div>';
    else h += '<p class="welcome">Kapitola neobsahuje žiadne ťahy.</p>';
    if (ch.errors.length) {
      h += '<div class="chap-sub" style="color:var(--warn);margin-top:12px">' +
        ch.errors.map(function (e) { return esc(e.text); }).join('<br>') + '</div>';
    }
    $('notation').innerHTML = h;
    markCurrent();
  }

  function markCurrent() {
    var prev = $('notation').querySelectorAll('.mv.cur');
    Array.prototype.forEach.call(prev, function (e) { e.classList.remove('cur'); });
    if (S.mode !== 'chapter' || !S.node || !S.node.parent) return;
    var el = $('notation').querySelector('.mv[data-id="' + S.node.id + '"]');
    if (el) {
      el.classList.add('cur');
      if (S.tab === 'notation') scrollIntoPanel(el, $('notation'));
    }
  }

  function scrollIntoPanel(el, panel) {
    var r = el.getBoundingClientRect(), p = panel.getBoundingClientRect();
    if (r.top < p.top + 10 || r.bottom > p.bottom - 10) {
      panel.scrollTop += (r.top - p.top) - p.height / 3;
    }
  }

  /* ---------- strom variantov ---------- */
  function posKey(fen) { return fen.split(' ').slice(0, 4).join(' '); }

  function buildTrie(list) {
    var tid = 0;
    S.tById = {};
    function mk(parent, src) {
      var t = {
        id: 't' + (tid++), parent: parent, children: [], chapters: [], ends: [], refs: {},
        fen: src.fen, san: src.san, uci: src.uci, color: src.color, moveNumber: src.moveNumber,
        from: src.from, to: src.to, arrows: [], squares: []
      };
      S.tById[t.id] = t;
      return t;
    }
    var root = mk(null, { fen: list.length ? list[0].root.fen : PGNParser.DEFAULT_FEN });
    list.forEach(function (ch) {
      var t = root;
      t.chapters.push(ch.index); t.refs[ch.index] = ch.root;
      for (var i = 0; i < ch.mainline.length; i++) {
        var nd = ch.mainline[i];
        if (hidden(nd)) break;
        var key = posKey(nd.fen), c = null;
        for (var j = 0; j < t.children.length; j++) if (posKey(t.children[j].fen) === key && t.children[j].san === nd.san) c = t.children[j];
        if (!c) { c = mk(t, nd); t.children.push(c); }
        c.chapters.push(ch.index); c.refs[ch.index] = nd;
        t = c;
      }
      t.ends.push(ch.index);
    });
    return root;
  }

  function chips(list) {
    return list.map(function (i) {
      return '<span class="tchip" data-ch="' + i + '" title="' + esc(dispText(chapters()[i - 1].name)) + '">' + i + '</span>';
    }).join('');
  }

  function renderTrieChildren(t) {
    var out = '';
    t.children.forEach(function (c) {
      var run = [c];
      while (true) {
        var last = run[run.length - 1];
        if (last.children.length === 1 && !last.ends.length) run.push(last.children[0]);
        else break;
      }
      var end = run[run.length - 1];
      var branching = end.children.length > 0;
      out += '<div class="trow"><span class="tg' + (branching ? '' : ' leaf') + '" data-tg="' + end.id + '">' +
        (branching ? '\u25BE' : '\u2022') + '</span><span class="moves">';
      run.forEach(function (x, i) {
        out += '<span class="tmv" data-t="' + x.id + '">' + moveLabel(x, i === 0) + '</span> ';
      });
      if (end.ends.length) out += (branching ? '<span class="tcount">koniec:</span> ' : '') + chips(end.ends);
      if (branching) out += ' <span class="tcount">' + end.chapters.length + ' kap.</span>';
      out += '</span>' + treeBadge(c) + '</div>';
      if (branching) out += '<div class="tchildren" id="tc-' + end.id + '">' + renderTrieChildren(end) + '</div>';
    });
    return out;
  }

  function renderTree() {
    if (!S.data) { $('tree').innerHTML = ''; return; }
    var list = selectedChapters();
    if (!list.length) {
      $('tree').innerHTML = '<p class="welcome">Nie je vybraná žiadna kapitola. Zaškrtni kapitoly vľavo alebo zadaj rozsah.</p>';
      S.trie = null; return;
    }
    var keepFen = S.tnode ? S.tnode.fen : null;
    S.trie = buildTrie(list);
    collectTrieKeys(S.trie);
    S.tnode = null;
    if (keepFen) {
      for (var id in S.tById) if (S.tById[id].fen === keepFen) { S.tnode = S.tById[id]; break; }
    }
    var h = '<div class="tree-help">Strom spája hlavné varianty vybraných kapitol (' + list.length +
      '). Klik na ťah ukáže pozíciu, číslo kapitoly otvorí kapitolu na tom mieste. \u25BE zbalí alebo rozbalí vetvu.</div>';
    h += renderTrieChildren(S.trie);
    $('tree').innerHTML = h;
    if (S.mode === 'tree' && !S.tnode) S.tnode = S.trie;
    markTree();
  }

  function markTree() {
    Array.prototype.forEach.call($('tree').querySelectorAll('.tmv.cur'), function (e) { e.classList.remove('cur'); });
    if (S.mode !== 'tree' || !S.tnode) return;
    var el = $('tree').querySelector('.tmv[data-t="' + S.tnode.id + '"]');
    if (el) {
      el.classList.add('cur');
      var box = el.closest('.tchildren.closed');
      while (box) {
        box.classList.remove('closed');
        var tg = $('tree').querySelector('.tg[data-tg="' + box.id.slice(3) + '"]');
        if (tg) tg.textContent = '\u25BE';
        box = box.parentElement ? box.parentElement.closest('.tchildren.closed') : null;
      }
      scrollIntoPanel(el, $('tree'));
    }
  }

  /* ---------- šachovnica ---------- */
  function fenBoard(fen) {
    var rows = fen.split(' ')[0].split('/'), b = [];
    for (var r = 0; r < 8; r++) {
      var line = [], row = rows[r] || '';
      for (var i = 0; i < row.length; i++) {
        var ch = row[i];
        if (/\d/.test(ch)) for (var k = 0; k < +ch; k++) line.push(null);
        else line.push(ch);
      }
      while (line.length < 8) line.push(null);
      b.push(line);
    }
    return b;
  }

  /* ---------- užšie okno: výsuvný panel s nastavením a kapitolami, posuvná lišta režimov ---------- */
  function drawer(on) { document.body.classList.toggle('drawer', on); }
  function phone() { return window.innerWidth < 700; }
  function modeIntoView() {
    var seg = $('modeSeg'), b = seg.querySelector('.on');
    if (b && seg.scrollWidth > seg.clientWidth) seg.scrollLeft = b.offsetLeft - seg.offsetLeft - (seg.clientWidth - b.offsetWidth) / 2;
  }

  function drawBoard(fen, last, arrows, squares) {
    promoClose();                                          // pozícia sa mení – rozpracovaný výber figúry už neplatí
    var o = orientation(), b = fenBoard(fen), html = '', hide = blindHidden();     // naslepo: bez figúrok a bez zvýraznenia ťahu
    for (var vr = 0; vr < 8; vr++) {
      for (var vf = 0; vf < 8; vf++) {
        var r = o === 'w' ? vr : 7 - vr, f = o === 'w' ? vf : 7 - vf;
        var sq = 'abcdefgh'[f] + (8 - r);
        var cls = 'sq ' + ((r + f) % 2 === 0 ? 'l' : 'd');
        if (!hide && last && (sq === last[0] || sq === last[1])) cls += ' last';
        html += '<div class="' + cls + '" data-sq="' + sq + '">';
        if (vr === 7) html += '<span class="coord cf">' + 'abcdefgh'[f] + '</span>';
        if (vf === 0) html += '<span class="coord cr">' + (8 - r) + '</span>';
        var p = b[r][f];
        if (p && !hide) {
          var col = p === p.toUpperCase() ? 'w' : 'b';
          html += '<div class="pc ' + col + PIECE[p.toLowerCase()] + '"></div>';
        }
        html += '</div>';
      }
    }
    $('board').innerHTML = html;
    drawArrows(arrows || [], squares || []);
  }

  function center(sq) {
    var f = sq.charCodeAt(0) - 97, r = +sq[1] - 1, o = orientation();
    return { x: (o === 'w' ? f : 7 - f) * 100 + 50, y: (o === 'w' ? 7 - r : r) * 100 + 50 };
  }

  function drawArrows(arrows, squares) {
    var svg = '<defs>';
    Object.keys(ARROW_COL).forEach(function (k) {
      svg += '<marker id="ah-' + k + '" orient="auto" markerWidth="4" markerHeight="8" refX="2.05" refY="2.01">' +
        '<path d="M0,0 V4 L3,2 Z" fill="' + ARROW_COL[k] + '"/></marker>';
    });
    svg += '</defs>';
    squares.forEach(function (s) {
      var c = center(s.sq);
      svg += '<circle cx="' + c.x + '" cy="' + c.y + '" r="45" fill="none" stroke="' + (ARROW_COL[s.c] || ARROW_COL.G) +
        '" stroke-width="7" opacity="0.8"/>';
    });
    arrows.forEach(function (a) {
      var p = center(a.f), q = center(a.t);
      var dx = q.x - p.x, dy = q.y - p.y, len = Math.sqrt(dx * dx + dy * dy) || 1;
      var ex = q.x - dx / len * 27, ey = q.y - dy / len * 27;
      svg += '<line x1="' + p.x + '" y1="' + p.y + '" x2="' + ex.toFixed(1) + '" y2="' + ey.toFixed(1) +
        '" stroke="' + (ARROW_COL[a.c] || ARROW_COL.G) + '" stroke-width="15" stroke-linecap="round" opacity="0.8" marker-end="url(#ah-' + (ARROW_COL[a.c] ? a.c : 'G') + ')"/>';
    });
    $('arrows').innerHTML = svg;
  }

  /* ---------- zobrazenie aktuálnej pozície ---------- */
  function showPosition() { closeChooser(true); showPosition0(); anaPreview(); }
  function showPosition0() {
    if (T.mode !== 'view') return;
    if (S.trial) { renderTrialView(); return; }
    $('tempBack').textContent = 'Späť na kapitolu';
    var temp = !!S.tempFen;
    $('tempBack').hidden = !temp;
    $('turnInfo').hidden = temp;
    $('boardWrap').classList.toggle('temp', temp);
    if (temp) {
      drawBoard(S.tempFen, null, [], []);
      $('boardTitle').textContent = (S.tempLabel || 'Pozícia z poznámky') + ' · na ťahu ' + sideName(S.tempFen.split(' ')[1]);
      updateNavButtons();
      return;
    }
    if (!S.data) { drawBoard(PGNParser.DEFAULT_FEN, null, [], []); updateNavButtons(); return; }

    if (S.mode === 'tree' && S.tnode) {
      var t = S.tnode;
      drawBoard(t.fen, t.from ? [t.from, t.to] : null, [], []);
      $('boardTitle').textContent = 'Strom variantov';
      $('turnInfo').textContent = (t.parent ? 'po ' + moveLabel(t, true) + ' · ' : 'začiatok · ') + 'na ťahu ' + sideName(t.fen.split(' ')[1]);
      var cb = '<p>Táto pozícia je v ' + (t.chapters.length === 1 ? 'kapitole ' + t.chapters[0] : t.chapters.length + ' kapitolách') +
        '. Klikni na číslo a kapitola sa otvorí na tomto mieste:</p><div class="chips">' + chips(t.chapters) + '</div>';
      if (t.children.length > 1) {
        cb += '<div class="chips"><span class="hint">Pokračovania:</span>' + t.children.map(function (c) {
          return '<span class="tchip" data-tgo="' + c.id + '" title="' + c.chapters.length + ' kap.">' + esc(moveLabel(c, true)) + '</span>';
        }).join('') + '</div>';
      }
      $('commentBox').innerHTML = cb;
      markTree();
      updateNavButtons();
      return;
    }

    var ch = S.chapter, n = S.node;
    if (!ch || !n) return;
    drawBoard(n.fen, n.from ? [n.from, n.to] : null, n.parent ? n.arrows : (n.arrows || []), n.parent ? n.squares : (n.squares || []));
    $('boardTitle').textContent = 'Kap. ' + ch.index + ' · ' + dispText(ch.name);
    $('turnInfo').textContent = (n.parent ? 'po ' + moveLabel(n, true) + ' · ' : 'začiatok · ') + 'na ťahu ' + sideName(n.fen.split(' ')[1]);

    var parts = [];
    if (!n.parent) {
      if (ch.root.intro.length) parts.push(ch.root.intro.map(fmtComment).join('<br>'));
    } else {
      n.before.concat(n.after).forEach(function (t) { parts.push(fmtComment(t)); });
    }
    var html = parts.length ? '<p>' + parts.join('</p><p>') + '</p>'
      : '<span class="empty">' + (n.parent ? 'Bez poznámky k tomuto ťahu.' : 'Začiatok kapitoly – pokračuj šípkou \u2192.') + '</span>';
    var opts = uniqueKids(n);
    if (opts.length > 1) {
      html += '<div class="chips"><span class="hint">Možnosti:</span>' + opts.map(function (c, i) {
        return '<span class="tchip' + (i === 0 ? ' main' : '') + '" data-go="' + c.id + '" title="' + (i === 0 ? 'hlavné pokračovanie' : 'podvariant') + '">' +
          esc(moveLabel(c, true)) + '</span>';
      }).join('') + '</div>';
    }
    $('commentBox').innerHTML = html;
    markCurrent();
    updateNavButtons();
  }

  /* ---------- navigácia ---------- */
  function nextNode() {
    if (S.mode === 'tree') return S.tnode && S.tnode.children[0] ? S.tnode.children[0] : null;
    var n = S.node && S.node.children[0];
    return n && !hidden(n) ? n : null;
  }
  /* ---------- výber variantu pri rozvetvení ---------- */
  function forwardOptions() {
    if (S.tempFen) return [];
    if (S.mode === 'tree') return S.tnode ? S.tnode.children.slice() : [];
    return S.node ? uniqueKids(S.node) : [];
  }
  /* pokračovania v kapitole bez duplicít (autor niekedy zopakuje hlavný ťah aj ako podvariant) */
  function uniqueKids(n) {
    var seen = {};
    return n.children.filter(function (c) {
      if (hidden(c)) return false;
      var k = c.uci || c.id;
      if (seen[k]) return false;
      seen[k] = 1; return true;
    });
  }
  function stepForward() {
    if (S.choose) { pickChoice(S.choose.sel); return; }
    if (S.trial) { if (S.trial.idx < S.trial.moves.length) { S.trial.idx++; showPosition(); } return; }
    var opts = forwardOptions();
    if (!opts.length) return;
    if (opts.length === 1 || !S.settings.chooseVar) { go(opts[0]); return; }
    openChooser(opts);
  }
  function previewLine(n, max) {
    var out = [], x = n, k = 0;
    while (x && k < max) {
      out.push(moveLabel(x, k === 0));
      var nx = x.children[0];
      if (!nx || (S.mode === 'chapter' && hidden(nx))) { x = null; break; }
      if (x.children.length > 1 && k > 0) { out.push('\u2026'); x = null; break; }
      x = nx; k++;
    }
    if (x) out.push('\u2026');
    return out.join(' ');
  }
  function openChooser(opts) {
    S.choose = { opts: opts, sel: 0 };
    var tree = S.mode === 'tree';
    var h = '<div class="vc-head">' + (tree ? 'Rozvetvenie – vyber pokračovanie' : 'Vyber pokračovanie') + '</div>';
    h += opts.map(function (c, i) {
      var meta = tree
        ? (c.chapters.length === 1 ? 'kap. ' + c.chapters[0] : c.chapters.length + ' kap.') + ' ' + treeBadge(c)
        : (i === 0 ? 'hlavné pokračovanie' : 'podvariant');
      return '<div class="vc-item" data-k="' + i + '"><span class="vc-key">' + (i + 1) + '</span>' +
        '<span class="vc-mv">' + esc(moveLabel(c, true)) + nagHtml(c.nags || []) + '</span>' +
        '<span class="vc-meta">' + meta + '</span>' +
        '<span class="vc-prev">' + esc(previewLine(c, 6)) + '</span></div>';
    }).join('');
    h += '<div class="vc-foot">\u2191\u2193 výber · Enter alebo \u2192 potvrdiť · Esc zrušiť</div>';
    var box = $('varChooser');
    box.innerHTML = h;
    // ponuka na polovici šachovnice oproti figúrkam strany na ťahu, aby nezakrývala šípky ťahov
    var fen = S.mode === 'tree' ? S.tnode.fen : S.node.fen;
    var moverAtBottom = fen.split(' ')[1] === orientation();
    box.classList.toggle('at-top', moverAtBottom);
    box.classList.toggle('at-bottom', !moverAtBottom);
    box.hidden = false;
    markChoice();
  }
  function markChoice() {
    var c = S.choose;
    if (!c) return;
    Array.prototype.forEach.call($('varChooser').querySelectorAll('.vc-item'), function (el) {
      el.classList.toggle('on', +el.dataset.k === c.sel);
    });
    var arr = [];
    c.opts.forEach(function (o, i) { if (o.from && i !== c.sel) arr.push({ c: 'Q', f: o.from, t: o.to }); });
    var s = c.opts[c.sel];
    if (s && s.from) arr.push({ c: 'B', f: s.from, t: s.to });
    drawArrows(arr, []);
  }
  function pickChoice(i) {
    var c = S.choose;
    if (!c || !c.opts[i]) return;
    var n = c.opts[i];
    closeChooser(true);
    go(n);
  }
  function closeChooser(silent) {
    if (!S.choose) return;
    S.choose = null;
    $('varChooser').hidden = true;
    if (!silent) showPosition0();                          // obnoviť šípky autora
  }

  function prevNode() {
    if (S.mode === 'tree') return S.tnode ? S.tnode.parent : null;
    return S.node ? S.node.parent : null;
  }
  function go(n) {
    if (!n) return;
    S.tempFen = null;
    exitTrial();
    if (S.mode === 'tree') S.tnode = n; else S.node = n;
    showPosition();
  }
  function stepBack() {
    if (S.trial) { if (S.trial.idx > 0) S.trial.idx--; else exitTrial(); showPosition(); return; }
    go(prevNode());
  }
  function goStart() {
    exitTrial();
    if (S.mode === 'tree') { go(S.trie); return; }
    if (S.chapter) go(S.chapter.root);
  }
  function goEnd() {
    if (S.trial) { S.trial.idx = S.trial.moves.length; showPosition(); return; }
    var n = S.mode === 'tree' ? S.tnode : S.node;
    if (!n) return;
    while (n.children[0] && !(S.mode === 'chapter' && hidden(n.children[0]))) n = n.children[0];
    go(n);
  }
  function updateNavButtons() {
    if (S.trial) {
      var more = S.trial.idx < S.trial.moves.length;
      $('bNext').disabled = !more; $('bEnd').disabled = !more;
      $('bPrev').disabled = false; $('bStart').disabled = false;
      return;
    }
    var has = !!S.data && !S.tempFen;
    $('bNext').disabled = !has || !nextNode();
    $('bEnd').disabled = !has || !nextNode();
    $('bPrev').disabled = !has || !prevNode();
    $('bStart').disabled = !has || !prevNode();
  }

  function switchTab(tab) {
    S.tab = tab;
    Array.prototype.forEach.call(document.querySelectorAll('.tabs button'), function (b) { b.classList.toggle('on', b.dataset.tab === tab); });
    $('notation').hidden = tab !== 'notation';
    $('tree').hidden = tab !== 'tree';
    $('progress').hidden = tab !== 'progress';
    $('check').hidden = tab !== 'check';
    $('today').hidden = tab !== 'today';
    document.body.classList.toggle('dnes', tab === 'today');
    if (tab === 'today') renderToday();
    if (tab === 'tree') renderTree();
    if (tab === 'progress') renderProgressTab();
    if (tab === 'check') renderCheck();
    if ((tab === 'notation' || tab === 'check' || tab === 'today') && S.mode === 'tree') { S.mode = 'chapter'; showPosition(); }
    if (tab === 'notation') markCurrent();
  }

  /* ---------- udalosti ---------- */
  function bind() {
    $('fileInput').addEventListener('change', function (e) {
      if (e.target.files && e.target.files[0]) readFile(e.target.files[0]);
      e.target.value = '';
    });

    var dz = $('dropzone'), dragDepth = 0;
    window.addEventListener('dragenter', function (e) { e.preventDefault(); dragDepth++; dz.classList.add('show'); });
    window.addEventListener('dragleave', function (e) { e.preventDefault(); dragDepth--; if (dragDepth <= 0) { dragDepth = 0; dz.classList.remove('show'); } });
    window.addEventListener('dragover', function (e) { e.preventDefault(); });
    window.addEventListener('drop', function (e) {
      e.preventDefault(); dragDepth = 0; dz.classList.remove('show');
      if (!WEB && e.dataTransfer.files && e.dataTransfer.files[0]) readFile(e.dataTransfer.files[0]);
    });

    $('moreBtn').addEventListener('click', function () {
      S.settings.moreOpen = !S.settings.moreOpen;
      syncSettingsUI(); save();
    });
    $('colorSeg').addEventListener('click', function (e) {
      var v = e.target.dataset && e.target.dataset.v;
      if (!v) return;
      S.settings.color = v; S.settings.flip = false;
      rememberColor();                                      // farba platí pre tento súbor
      syncSettingsUI(); showPosition(); trainSettingsChanged(); save();
    });
    $('notSeg').addEventListener('click', function (e) {
      var v = e.target.dataset && e.target.dataset.v;
      if (!v) return;
      S.settings.notation = v;
      syncSettingsUI(); renderChapterList(); renderNotation();
      if (S.tab === 'tree') renderTree();
    if (S.tab === 'check') renderCheck();
      showPosition(); trainSettingsChanged(); save();
    });
    $('fastSeg').addEventListener('click', function (e) {
      var v = e.target.dataset && +e.target.dataset.v;
      if (!v) return;
      S.settings.fastSecs = v;                       // čas na ťah: správne do tohto času = úroveň +1
      syncSettingsUI(); trainSettingsChanged(); clockSync(); save();
    });
    $('showTimeBar').addEventListener('change', function (e) {
      S.settings.timeBar = e.target.checked; clockSync(); save();
    });
    $('chooseVar').addEventListener('change', function (e) {
      S.settings.chooseVar = e.target.checked; closeChooser(); save();
    });
    $('showComments').addEventListener('change', function (e) {
      S.settings.showComments = e.target.checked; renderNotation(); save();
    });
    $('useMdl').addEventListener('change', function (e) {
      S.settings.useMdl = e.target.checked;
      if (S.chapter && T.mode === 'view') openChapter(S.chapter.index, null, true);
      trainSettingsChanged();
      save();
    });
    function readMv() {
      var a = parseInt($('mvFrom').value, 10), b = parseInt($('mvTo').value, 10);
      S.settings.mvFrom = a > 0 ? a : null;
      S.settings.mvTo = b > 0 ? b : null;
      syncSettingsUI();
      applyRangeChange();
    }
    $('mvFrom').addEventListener('change', readMv);
    $('mvTo').addEventListener('change', readMv);

    function applyChapterRange() {
      if (!S.data) return;
      var n = chapters().length;
      var a = parseInt($('chFrom').value, 10) || 1, b = parseInt($('chTo').value, 10) || n;
      a = Math.max(1, Math.min(n, a)); b = Math.max(1, Math.min(n, b));
      if (a > b) { var x = a; a = b; b = x; }
      $('chFrom').value = a; $('chTo').value = b;
      var list = [];
      for (var i = a; i <= b; i++) list.push(i);
      setSelected(list);
    }
    $('chFrom').addEventListener('change', applyChapterRange);
    $('chTo').addEventListener('change', applyChapterRange);
    $('selAll').addEventListener('click', function () {
      setSelected(chapters().map(function (c) { return c.index; }));
      showChapterRange();
    });
    $('selBase').addEventListener('click', function () { setSelected(baseList()); showChapterRange(); });
    $('selNone').addEventListener('click', function () { setSelected([]); });

    $('chapterList').addEventListener('click', function (e) {
      if (T.active) return;
      var li = e.target.closest('li');
      if (!li) return;
      var i = +li.dataset.i;
      if (e.target.tagName === 'INPUT') {
        var list = S.settings.selected.filter(function (x) { return x !== i; });
        if (e.target.checked) list.push(i);
        setSelected(list);
        return;
      }
      openChapter(i);
      if (S.tab === 'today' && T.mode === 'view') switchTab('notation');      // klik na kapitolu: hráč si ju chce prezrieť
      drawer(false);
    });
    $('menuBtn').addEventListener('click', function () { drawer(true); });
    $('drawerClose').addEventListener('click', function () { drawer(false); });
    $('drawerBack').addEventListener('click', function () { drawer(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 1150) drawer(false); modeIntoView(); });

    $('notation').addEventListener('click', function (e) {
      var fl = e.target.closest('.fenlink');
      if (fl) { showTempFen(fl.dataset.fen); return; }
      var mv = e.target.closest('.mv');
      if (mv && S.byId[mv.dataset.id]) { S.mode = 'chapter'; go(S.byId[mv.dataset.id]); }
    });
    $('commentBox').addEventListener('click', function (e) {
      var fl = e.target.closest('.fenlink');
      if (fl) { showTempFen(fl.dataset.fen); return; }
      if (trialClick(e)) return;
      var g = e.target.closest('[data-go]');
      if (g && S.byId[g.dataset.go]) { go(S.byId[g.dataset.go]); return; }
      var tg2 = e.target.closest('[data-tgo]');
      if (tg2 && S.tById[tg2.dataset.tgo]) { go(S.tById[tg2.dataset.tgo]); return; }
      var c = e.target.closest('[data-ch]');
      if (c) openFromTree(+c.dataset.ch);
    });
    $('tree').addEventListener('click', function (e) {
      var tg = e.target.closest('.tg');
      if (tg && !tg.classList.contains('leaf')) {
        var box = $('tc-' + tg.dataset.tg);
        if (box) { box.classList.toggle('closed'); tg.textContent = box.classList.contains('closed') ? '\u25B8' : '\u25BE'; }
        return;
      }
      var c = e.target.closest('[data-ch]');
      if (c) {
        var row = c.closest('.trow'), tm = row ? row.querySelectorAll('.tmv') : [];
        var tn = tm.length ? S.tById[tm[tm.length - 1].dataset.t] : null;
        openFromTree(+c.dataset.ch, tn);
        return;
      }
      var m = e.target.closest('.tmv');
      if (m && S.tById[m.dataset.t]) { S.mode = 'tree'; S.tempFen = null; exitTrial(); S.tnode = S.tById[m.dataset.t]; showPosition(); }
    });

    $('bStart').addEventListener('click', goStart);
    $('bPrev').addEventListener('click', stepBack);
    $('bNext').addEventListener('click', stepForward);
    $('varChooser').addEventListener('click', function (e) {
      var it = e.target.closest('.vc-item');
      if (it) pickChoice(+it.dataset.k);
      e.stopPropagation();
    });
    $('boardWrap').addEventListener('click', function () { if (S.choose) closeChooser(); });
    $('bEnd').addEventListener('click', goEnd);
    $('bFlip').addEventListener('click', function () { S.settings.flip = !S.settings.flip; showPosition(); save(); });
    $('tempBack').addEventListener('click', function () { S.tempFen = null; exitTrial(); showPosition(); });

    Array.prototype.forEach.call(document.querySelectorAll('.tabs button'), function (b) {
      b.addEventListener('click', function () { switchTab(b.dataset.tab); });
    });

    $('warnBtn').addEventListener('click', function () {
      var h = '<ul>';
      chapters().forEach(function (c) {
        c.errors.forEach(function (er) { h += '<li><b>Kapitola ' + c.index + '</b> (' + esc(dispText(c.name)) + '): ' + esc(er.text) + '</li>'; });
      });
      $('warnList').innerHTML = h + '</ul>';
      $('warnDialog').classList.add('show');
    });
    $('verLbl').addEventListener('click', function () { $('aboutDialog').classList.add('show'); });
    $('aboutBtn').addEventListener('click', function () { $('aboutDialog').classList.add('show'); });
    $('aboutClose').addEventListener('click', function () { $('aboutDialog').classList.remove('show'); });
    $('aboutDialog').addEventListener('click', function (e) { if (e.target === this) this.classList.remove('show'); });
    $('warnClose').addEventListener('click', function () { $('warnDialog').classList.remove('show'); });

    document.addEventListener('keydown', function (e) {
      if (promoOpen()) { if (e.key === 'Escape') { e.preventDefault(); promoClose(); } return; }   // výber figúry pri premene: Esc ho zruší
      if (document.body.classList.contains('drawer')) { if (e.key === 'Escape') drawer(false); return; }
      if (document.querySelector('.dialog-back.show')) return;        // otvorené okno (Knižnica, Upozornenia): klávesy nepatria šachovnici
      if (/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName) && document.activeElement.type !== 'checkbox') return;
      if (T.mode !== 'view') { trainKey(e); return; }
      if (!S.data) return;
      var k = e.key;
      if (S.choose) {
        var cc = S.choose, nOpt = cc.opts.length;
        if (k === 'ArrowDown') { cc.sel = (cc.sel + 1) % nOpt; markChoice(); }
        else if (k === 'ArrowUp') { cc.sel = (cc.sel + nOpt - 1) % nOpt; markChoice(); }
        else if (k === 'Enter' || k === 'ArrowRight' || k === ' ') pickChoice(cc.sel);
        else if (k === 'Escape' || k === 'ArrowLeft') closeChooser();
        else if (/^[1-9]$/.test(k) && +k <= nOpt) pickChoice(+k - 1);
        else return;
        e.preventDefault();
        return;
      }
      if (k === 'ArrowRight') { stepForward(); e.preventDefault(); }
      else if (k === 'ArrowLeft') { stepBack(); e.preventDefault(); }
      else if (k === 'Escape' && S.trial) { exitTrial(); showPosition(); e.preventDefault(); }
      else if (k === 'Home') { goStart(); e.preventDefault(); }
      else if (k === 'End') { goEnd(); e.preventDefault(); }
      else if (k === 'ArrowDown' || k === 'ArrowUp') {
        var i = (S.chapter ? S.chapter.index : 1) + (k === 'ArrowDown' ? 1 : -1);
        if (i >= 1 && i <= chapters().length) openChapter(i, null, true);
        e.preventDefault();
      }
    });
  }

  function openFromTree(chIndex, tnode) {
    var t = tnode || S.tnode;
    var node = t && t.refs ? t.refs[chIndex] : null;
    openChapter(chIndex, node || null);
  }

  function showTempFen(fen, label) {
    S.tempLabel = label || 'Pozícia z poznámky';
    try {
      var c = new Chess();
      if (!c.load(fen)) return;
    } catch (e) { return; }
    S.tempFen = fen;
    showPosition();
  }

  /* ===================================================================
     TRÉNING – krok 2: Učenie, Celý variant, Náhodná pozícia
     =================================================================== */
  var MODE_NAMES = { view: 'Prehliadka', learn: 'Učenie', review: 'Opakovanie', line: 'Celý variant', exam: 'Skúška', random: 'Náhodná pozícia', sprint: 'Šprint', spar: 'Sparing' };
  var T = {
    mode: 'view', active: false, plan: null,
    lines: [], li: -1, queue: [], qi: -1,
    L: null, cur: -1, fen: null, last: null,
    qIdx: null, expected: null, entry: null,
    att: 0, hint: false, revealed: false, isRepeat: false, wrong: [],
    waiting: false, busy: false, awaitNext: null, lana: null, laterFn: null,
    repeatUntil: -1, rewound: {}, lineStat: null,
    stats: null, log: [], noteOpen: false, timer: null,
    learnQ: false, item: null, askTime: 0, clockStop: 0, timeOn: false, barKey: '',
    markNode: null, noteMark: null,
    blind: false, peek: false, peeked: false
  };
  var Input = { sel: null, drag: null };

  /* ---------- naslepo: šachovnica bez figúrok (Celý variant, Náhodná pozícia) ---------- */
  function blindModeOk() { return T.mode === 'line' || T.mode === 'random'; }
  function blindOn() { return T.active && T.blind && blindModeOk(); }
  function blindHidden() { return blindOn() && !T.peek; }
  function syncBlind() {
    var on = blindOn(), el = $('blindBar');
    document.body.classList.toggle('blind-on', on);
    el.hidden = !on;
    if (!on) return;
    var L = T.L, n = L ? (T.waiting ? nodeAt(L, T.qIdx - 1) : nodeAt(L, T.cur)) : null;
    var h = '<span class="bb-tag">Naslepo</span>';
    if (n && n.parent) h += '<span>Posledný ťah:<b>' + esc(moveLabel(n, true)) + '</b></span>';
    else h += '<span>' + (L && L.chapter.root.fen !== PGNParser.DEFAULT_FEN ? 'Východisková pozícia kapitoly' : 'Základné postavenie') + '</span>';
    h += '<span class="bb-side">' + (T.peek ? 'figúrky sú zobrazené' : (T.waiting ? 'na ťahu si ty (' + sideName(S.settings.color) + ')' : '')) + '</span>';
    el.innerHTML = h;
  }

  function rKey(fen) { return Repertoire.posKey(fen); }
  function nodeAt(L, i) { return i < 0 ? L.chapter.root : L.nodes[i]; }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; }
    return a;
  }
  function later(fn, ms) {
    clearTimeout(T.timer);
    T.laterFn = fn;                                        // odložený krok – analýza počas učenia ho zastaví a po návrate dokončí
    T.timer = setTimeout(function () { T.laterFn = null; fn(); }, ms);
  }
  function plural(n, a, b, c) { return n === 1 ? a : (n >= 2 && n <= 4 ? b : c); }

  function baseOpts() {
    var st = S.settings;
    var ok = validRange();
    return {
      color: st.color, selected: st.selected.slice(),
      useMdl: !!(S.data && S.data.hasMdl && st.useMdl),
      mvFrom: ok ? st.mvFrom : null, mvTo: ok ? st.mvTo : null
    };
  }
  /* výber na tréning: pri postupnom odomykaní bez zamknutých kapitol */
  function trainOpts() {
    var o = baseOpts();
    if (S.settings.unlock && S.data) {
      var lk = lockedSet();
      o.selected = o.selected.filter(function (i) { return !lk[i]; });
    }
    if (T.only) o.selected = T.only.slice();               // kapitola spustená z karty Dnes
    return o;
  }

  /* Učenie: línia je prejdená, keď má každý tvoj ťah v nej záznam v Pokroku (videný v Učení alebo zahraný inde) */
  function lineSeen(L, recs) {
    return L.questions.every(function (i) { return !!recs[pKey(L.nodes[i].parent.fen)]; });
  }
  /* línie na učenie: pri zapnutom preskakovaní len neprejdené; keď sú prejdené všetky, ide sa od začiatku */
  function learnSet(p) {
    var recs = pgLoad().recs, rest = p.lines.filter(function (L) { return !lineSeen(L, recs); });
    var skip = T.mode === 'learn' && S.settings.learnSkip && rest.length > 0;
    return { lines: skip ? rest : p.lines, seen: p.lines.length - rest.length, rest: rest.length, skip: skip };
  }

  /* kapitola s viac líniami, než sa trénuje (celý repertoár v jednej partii) – upozornenie na úvodnej obrazovke režimu */
  function capNote(p) {
    if (!p || !p.capped || !p.capped.length) return '';
    var one = p.capped.length === 1;
    return '<p class="tp-warn">' + (one ? 'Kapitola ' : 'Kapitoly ') + p.capped.join(', ') + (one ? ' má' : ' majú') + ' viac ako ' + p.maxLines +
      ' línií. Trénuje sa prvých ' + p.maxLines + ' línií ' + (one ? 'kapitoly' : 'každej z nich') + ' – rozdeľ ' + (one ? 'ju' : 'ich') + ' v PGN na viac kapitol.</p>';
  }

  /* Línie od prvého nového ťahu (Učenie, Celý variant): spoločný začiatok línie sa len prehrá a otázky začnú
     jeden tvoj ťah pred prvou pozíciou, ktorá v tejto relácii ešte nebola. Línia bez novej pozície sa vynechá.
     known = pozície, ktoré sa rátajú ako známe už na začiatku (v Učení tie, ktoré majú záznam v Pokroku).
     Vracia: lines (ponechané línie), from (pre každú index uzla prvej otázky, -1 = od začiatku línie), asked, full. */
  function planShared(lines, known) {
    var seen = {}, out = [], from = [], asked = 0, full = 0;
    lines.forEach(function (L) {
      var qs = L.questions, k = -1, j;
      for (j = 0; j < qs.length; j++) {
        var key = pKey(L.nodes[qs[j]].parent.fen);
        if (!seen[key] && !(known && known[key])) { k = j; break; }
      }
      if (k < 0) return;
      var a = Math.max(0, k - 1);
      for (j = a; j < qs.length; j++) seen[pKey(L.nodes[qs[j]].parent.fen)] = 1;
      out.push(L); from.push(a > 0 ? qs[a] : -1);
      asked += qs.length - a; full += qs.length;
    });
    return { lines: out, from: from, asked: asked, full: full };
  }
  /* línie relácie Učenia alebo Celého variantu v poradí po sebe + pozície známe od začiatku */
  function lineSource(p) {
    if (T.mode !== 'learn') return { lines: p.lines, known: null };
    var ls = learnSet(p);
    return { lines: ls.lines, known: ls.skip ? pgLoad().recs : null };
  }

  /* ---------- prepínanie režimov ---------- */
  function syncModeSeg() {
    Array.prototype.forEach.call($('modeSeg').children, function (b) { b.classList.toggle('on', b.dataset.m === T.mode); });
  }

  function setMode(m) {
    if (m === T.mode) return;
    if (T.active) {
      if (!confirm('Ukončiť rozbehnutý tréning? Odpovede, úrovne a body sú uložené, výsledok relácie sa už neukáže.')) { syncModeSeg(); return; }
      stopSession();
    }
    Engine.stopAll();
    T.ana = null;
    AN.forced = false; anaStop(); AN.fen = null;
    closeChooser(true);
    exitTrial();
    T.mode = m; T.only = null; T.dueOnly = false;
    syncModeSeg(); modeIntoView();
    var training = m !== 'view';
    if (!training) document.body.classList.remove('setup');
    document.body.classList.toggle('training', training);
    $('trainPanel').hidden = !training;
    $('trainBar').hidden = !training;
    $('trainMsg').hidden = !training;
    $('trainNote').hidden = true;
    $('commentBox').hidden = training;
    $('viewNav').hidden = training;
    $('viewTabs').hidden = training;
    $('notation').hidden = training || S.tab !== 'notation';
    $('tree').hidden = training || S.tab !== 'tree';
    $('progress').hidden = training || S.tab !== 'progress';
    $('check').hidden = training || S.tab !== 'check';
    $('today').hidden = training || S.tab !== 'today';
    document.body.classList.toggle('dnes', !training && S.tab === 'today');
    if (!training && S.tab === 'check') renderCheck();
    clearSel();
    if (!training) {
      $('turnInfo').hidden = false;
      showPosition();
      refreshProgressViews();
      return;
    }
    renderSetup();
  }

  function trainSettingsChanged() {
    PC.sig = null; PC.selSig = null;
    if (T.active) return;
    T.only = null; T.dueOnly = false;
    refreshProgressViews();
    if (T.mode !== 'view') renderSetup();
  }

  /* ---------- úvodná obrazovka režimu ---------- */
  var MODE_INFO = {
    learn: 'Program ukáže každý tvoj ťah fialovou šípkou a ty ho zahráš na šachovnici. Súperove ťahy hrá program. Zobrazujú sa poznámky aj šípky a krúžky autora z PGN. Body sa nepočítajú.',
    exam: 'Skúška jednej kapitoly: všetky tvoje ťahy za sebou, bez nápovedy a bez druhého pokusu. Zvládnutá je len bez jedinej chyby.',
    line: 'Program hrá súperove ťahy podľa PGN, ty hráš svoje ťahy bez nápovedy – línie idú jedna po druhej až do konca.',
    random: 'Náhodné pozície, ktoré si už prebral. Pred otázkou sa rýchlo prehrajú posledné ťahy, potom zahráš nasledujúci ťah.',
    sprint: 'Pozície, ktoré si už prebral, na čas – čo najviac správnych ťahov za 60 alebo 120 sekúnd. Prvá chyba šprint ukončí.',
    spar: 'Hráš s motorom od konca variantu, ktorý si už prebral – tam, kde ti skončí teória. Po zvolenom počte ťahov motor vyhodnotí, či si pozíciu udržal.',
    review: 'Pozície, ktoré sú dnes na rade, a nové línie. Nová línia nadväzuje na to, čo už vieš: známy začiatok sa prehrá, nové ťahy ukáže fialová šípka a potom si ich zahráš bez šípok.'
  };

  function renderSetup() {
    T.active = false; T.waiting = false; T.busy = false; T.awaitNext = null;
    T.blind = false; T.peek = false;
    syncBlind();
    clearTimeout(T.timer);
    document.body.classList.remove('session');
    var h = '<div class="tp-title">' + MODE_NAMES[T.mode] + '</div><p class="tp-info">' + MODE_INFO[T.mode] + '</p>';
    if (!S.data) {
      $('trainPanel').innerHTML = h + '<p class="tp-warn">Najprv načítaj PGN súbor.</p>';
      setMsg('', '');
      $('trainNote').hidden = true;
      drawBoard(PGNParser.DEFAULT_FEN, null, [], []);
      updateTrainButtons();
      return;
    }
    T.plan = Repertoire.build(S.data, trainOpts());
    var p = T.plan, st = S.settings;
    T.markNode = null; T.noteMark = null;
    h += capNote(p);
    if (T.mode === 'exam') { renderExamSetup(h); return; }
    h += lockNote();
    if (T.only) h += '<p class="tp-note">Len kapitola <b>' + T.only[0] + '</b>. <button class="linkbtn" id="tOnlyOff">Všetky vybrané kapitoly</button></p>';
    if (T.mode === 'review') { renderReviewSetup(h); return; }
    if (T.mode === 'spar') { renderSparSetup(h); return; }
    if (T.mode === 'sprint') { renderSprintSetup(h); return; }
    var chs = {};
    p.lines.forEach(function (L) { chs[L.chapter.index] = 1; });
    var nCh = Object.keys(chs).length;
    /* Celý variant so spoločnými začiatkami len prehranými: počty zodpovedajú tomu, na čo sa program naozaj opýta */
    var shLine = T.mode === 'line' && st.skipShared && p.lines.length ? planShared(p.lines, null) : null;
    var nLines = shLine ? shLine.lines.length : p.lines.length;
    var kPool = T.mode === 'random' ? knownPool(p) : null, nQ = shLine ? shLine.asked : p.questionCount;
    if (kPool) h += '<div class="tp-facts">' + knownFacts(kPool.length, p.pool.length) + '</div>';
    else h += '<div class="tp-facts"><div><b>' + nCh + '</b> ' + plural(nCh, 'kapitola', 'kapitoly', 'kapitol') + '</div>' +
      '<div><b>' + nLines + '</b> ' + plural(nLines, 'línia', 'línie', 'línií') + '</div>' +
      '<div><b>' + (shLine && st.lineOrder === 'rnd' ? 'asi ' : '') + nQ + '</b> ' +
      plural(nQ, 'tvoj ťah', 'tvoje ťahy', 'tvojich ťahov') + '</div></div>';
    h += '<p class="tp-note">Hráš za <b>' + (st.color === 'w' ? 'bieleho' : 'čierneho') + '</b>' +
      (p.chessable ? '. Súbor z Chessable: testuje sa len hlavný variant kapitol' : '') +
      (trainOpts().useMdl ? ', od značky \u25C6' : '') + '.</p>';
    if (T.mode === 'line') {
      h += '<label class="check"><input type="checkbox" id="optRewind"' + (st.rewind ? ' checked' : '') + '> <span>Po chybe zopakovať líniu od dvoch tvojich ťahov skôr</span></label>';
    }
    if ((T.mode === 'line' || T.mode === 'learn') && p.lines.length) {
      var src0 = lineSource(p), sp0 = planShared(src0.lines, src0.known), fullQ = 0;
      src0.lines.forEach(function (L) { fullQ += L.questions.length; });
      var rndO = st.lineOrder === 'rnd';
      h += '<label class="check"><input type="checkbox" id="optShared"' + (st.skipShared ? ' checked' : '') + '> <span>Spoločný začiatok línií len prehrať ' +
        '<span class="hint">(otázky začnú ťah pred miestom, kde sa línia líši' +
        (sp0.asked < fullQ ? '; ' + (rndO ? 'asi ' : '') + sp0.asked + ' ' + plural(sp0.asked, 'odpoveď', 'odpovede', 'odpovedí') + ' namiesto ' + fullQ : '') + ')</span></span></label>';
    }
    if (T.mode === 'line' || T.mode === 'learn') {
      h += '<div class="row"><label class="lbl">Poradie línií</label><div class="seg" id="optOrder">' +
        '<button data-v="seq" class="' + (st.lineOrder !== 'rnd' ? 'on' : '') + '">Po poradí</button>' +
        '<button data-v="rnd" class="' + (st.lineOrder === 'rnd' ? 'on' : '') + '">Náhodne</button></div></div>';
    }
    var ls = null;
    if (T.mode === 'learn' && p.lines.length) {
      ls = learnSet(p);
      h += '<label class="check"><input type="checkbox" id="optSkip"' + (st.learnSkip ? ' checked' : '') + '> <span>Preskočiť línie, ktoré som sa už učil ' +
        '<span class="hint">(prejdené: ' + ls.seen + ' z ' + p.lines.length + ')</span></span></label>';
      if (st.learnSkip && ls.seen) {
        if (!ls.rest) h += '<p class="tp-note">Všetky vybrané línie si sa už učil – začneš znova od začiatku.</p>';
        else if (st.lineOrder !== 'rnd') {
          var L1 = ls.lines[0];
          h += '<p class="tp-note">Pokračuješ <b>kapitolou ' + L1.chapter.index + '</b>' + (L1.lineCount > 1 ? ', línia ' + L1.lineNo + '/' + L1.lineCount : '') +
            ' · zostáva ' + ls.rest + ' ' + plural(ls.rest, 'línia', 'línie', 'línií') + '.</p>';
        } else h += '<p class="tp-note">Zostáva ' + ls.rest + ' ' + plural(ls.rest, 'línia', 'línie', 'línií') + ', ktoré si sa ešte neučil.</p>';
      }
    }
    var punN = -1;                                         // počet pozícií pre Potrestaj chybu; -1 = iný výber
    if (kPool && kPool.length) {
      var opts = [10, 20, 50, 0];
      h += '<div class="row"><label class="lbl">Počet otázok</label><div class="seg" id="optCount">' + opts.map(function (n) {
        return '<button data-v="' + n + '" class="' + (st.qCount === n ? 'on' : '') + '">' + (n ? n : 'všetky') + '</button>';
      }).join('') + '</div></div>';
      h += '<div class="row"><label class="lbl">Výber pozícií</label><div class="seg" id="optPick">' +
        '<button data-v="weak" class="' + (st.pick === 'weak' ? 'on' : '') + '">Slabé miesta</button>' +
        '<button data-v="even" class="' + (st.pick === 'even' ? 'on' : '') + '">Rovnomerne</button>' +
        '<button data-v="punish" class="' + (st.pick === 'punish' ? 'on' : '') + '">Potrestaj chybu</button></div></div>';
      if (st.pick === 'punish') {
        punN = punishPool(p).length;
        h += '<p class="tp-note" id="punNote">' + (punN
          ? 'Súper práve urobil chybu a ty ju potrestáš. Vo vybraných kapitolách ' + plural(punN, 'je', 'sú', 'je') + ' <b>' + punN + '</b> ' + plural(punN, 'taká prebratá pozícia', 'také prebraté pozície', 'takých prebratých pozícií') +
            ' – po ťahu súpera so značkou ?, ?? alebo ?!.'
          : 'Medzi prebratými pozíciami vo vybraných kapitolách nie je žiadna po ťahu súpera so značkou ?, ?? alebo ?!. Vyber viac kapitol alebo iný výber pozícií.') + '</p>';
      }
      if (st.pick === 'weak') {
        var wr = pgLoad().recs, wn = Date.now(), weakN = kPool.filter(function (q) { return Progress.isWeak(wr[q.key], wn); }).length;
        h += '<p class="tp-note" id="weakNote">Slabé miesta: <b>' + weakN + '</b> z ' + kPool.length + ' pozícií (nízka úroveň alebo časté chyby). ' +
          (st.qCount && st.qCount < kPool.length ? 'Prídu častejšie, ostatné však tiež.' : 'Pýtajú sa všetky prebraté pozície, slabé miesta prídu skôr.') + '</p>';
      }
      var sl = st.series || 1;
      h += '<div class="row"><label class="lbl">Ťahov za sebou</label><div class="seg" id="optSeries">' + [1, 2, 3].map(function (n) {
        return '<button data-v="' + n + '" class="' + (sl === n ? 'on' : '') + '">' + n + '</button>';
      }).join('') + '</div></div>';
      if (sl > 1) h += '<p class="tp-note">V každej pozícii zahráš až ' + sl + ' ťahy za sebou: súper odpovie podľa repertoára a pokračuješ v tej istej línii. ' +
        'Až potom príde ďalšia pozícia. Počet otázok je počet pozícií; keď sa línia skončí skôr, nová pozícia príde hneď.</p>';
    }
    if (blindModeOk() && !(kPool && !kPool.length)) {
      h += '<label class="check"><input type="checkbox" id="optBlind"' + (st.blind ? ' checked' : '') + '> <span>Naslepo – šachovnica bez figúrok <span class="hint">(pre silnejších hráčov)</span></span></label>';
      if (st.blind) {
        h += '<p class="tp-note">Figúrky nevidíš. Posledný ťah je napísaný nad šachovnicou' + (T.mode === 'random' ? ', celý zápis vpravo' : '') +
          '. Svoj ťah zadáš kliknutím na pole, z ktorého ťaháš, a potom na cieľové pole. Tlačidlo <b>Ukáž pozíciu</b> figúrky zobrazí – ťah je potom bez bodov. ' +
          'Po chybe a na konci ' + (T.mode === 'random' ? 'otázky' : 'línie') + ' sa pozícia ukáže sama. Úrovne pozícií v Pokroku sa tréningom naslepo nemenia.</p>';
      }
    }
    if (!p.lines.length) {
      h += '<p class="tp-warn">Vo vybranom rozsahu nie je žiadny tvoj ťah na otázku. Skontroluj farbu, vybrané kapitoly a rozsah ťahov vľavo.</p>';
    } else if (kPool && !kPool.length) {
      h += learnFirst('Vo vybraných kapitolách ešte nemáš nič prebraté. Najprv sa nauč aspoň jednu líniu, potom ťa z nej program vyskúša.');
    } else {
      h += '<button class="btn primary big" id="tStart"' + (punN === 0 ? ' disabled' : '') + '>Začať</button>';
    }
    h += '<p class="tp-note" style="margin-top:14px">Bodovanie: správny ťah na prvý pokus 3 body, na druhý pokus 1 bod, s nápovedou 0. Každých 10 správnych za sebou je bonus 5 bodov. Ťah mimo PGN posúdi motor: ak je najviac o 0,4 slabší ako ťah z prípravy, pokus sa nepočíta, inak je to chyba.</p>';
    $('trainPanel').innerHTML = h;
    setMsg(kPool && !kPool.length ? 'Najprv sa nauč aspoň jednu líniu.' : 'Nastav kapitoly a rozsah vľavo a klikni na Začať.', 'info');
    $('trainNote').hidden = true;
    if (p.lines.length) {
      var L0 = ls ? ls.lines[0] : p.lines[0], n0 = nodeAt(L0, L0.startIdx);
      T.L = L0; T.fen = n0.fen; T.last = n0.from ? [n0.from, n0.to] : null;
      renderTrainBoard();
      $('boardTitle').textContent = MODE_NAMES[T.mode];
      $('turnInfo').hidden = true;
    } else {
      drawBoard(PGNParser.DEFAULT_FEN, null, [], []);
    }
    updateTrainButtons();
  }

  function renderReviewSetup(h) {
    var st = S.settings, rc = reviewCounts();
    var fp = fullPlan(), s = Progress.summarize(fp.pool.map(function (q) { return q.key; }), pgLoad().recs, Date.now());
    h += '<div class="tp-facts"><div><b>' + rc.due + '</b>na rade dnes</div>' +
      '<div><b>' + rc.newAvail + '</b>' + plural(rc.newAvail, 'nová línia', 'nové línie', 'nových línií') + (rc.newMoves ? ' (' + rc.newMoves + ' ' + plural(rc.newMoves, 'ťah', 'ťahy', 'ťahov') + ')' : '') + '</div>' +
      '<div><b>' + s.pct + ' %</b>zvládnuté otvorenie</div></div>';
    h += '<p class="tp-note">Hráš za <b>' + (st.color === 'w' ? 'bieleho' : 'čierneho') + '</b>, vo vybraných kapitolách. ' +
      (st.newLines ? 'Nové línie dnes: ' + newToday() + ' z ' + st.newLines + '.' : 'Nové línie sú vypnuté, Opakovanie len opakuje.') + '</p>';
    h += '<div class="row"><label class="lbl">Nové línie denne</label><div class="seg" id="optNew">' + [0, 1, 3, 5].map(function (n) {
      return '<button data-v="' + n + '" class="' + (st.newLines === n ? 'on' : '') + '">' + n + '</button>';
    }).join('') + '</div></div>';
    var mx = st.reviewMax || 0, fit = newThatFit(rc.lines, rc.due, mx), all = rc.due + rc.newMoves, now = (mx ? Math.min(mx, rc.due) : rc.due) + newMoves(fit);
    if (rc.lines.length) h += '<ul class="nl-list" id="newList">' + rc.lines.map(function (x) {
      var n = x.items.length;
      return '<li>' + (x.resume ? 'Dokončíš začatú líniu' : 'Nová línia') + ': kapitola ' + x.line.chapter.index + ' · ' + esc(dispText(x.line.chapter.name)) + ' <span class="hint">(' + n + ' ' + plural(n, 'nový ťah', 'nové ťahy', 'nových ťahov') + ')</span></li>';
    }).join('') + '</ul>';
    h += '<div class="row"><label class="lbl">Pozícií v relácii</label><div class="seg" id="optMax">' + [20, 50, 0].map(function (n) {
      return '<button data-v="' + n + '" class="' + (mx === n ? 'on' : '') + '">' + (n || 'všetko') + '</button>';
    }).join('') + '</div></div>';
    if (now < all) h += '<p class="tp-note" id="maxNote">V tejto relácii <b>' + now + '</b> z ' + all + ' pozícií – najprv tie, ktoré čakajú najdlhšie. ' + (fit.length < rc.lines.length ? (fit.length ? 'Ďalšie nové línie prídu' : plural(rc.lines.length, 'Nová línia príde', 'Nové línie prídu', 'Nové línie prídu')) + ' v ďalšej relácii.' : 'Zvyšok príde v ďalšej relácii.') + '</p>';
    if (rc.due + rc.newAvail) h += '<button class="btn primary big" id="tStart">Začať</button>';
    else h += '<p class="tp-ok">Na dnes máš hotovo.</p><p class="tp-note">' + esc(nextDueText() || 'Vo vybraných kapitolách nie je nič na opakovanie.') + '</p>';
    h += '<p class="tp-note" style="margin-top:14px">Správne na prvý pokus do ' + fastSecs() + ' s (čas na ťah je vo Viac nastavení vľavo' + (st.timeBar ? ', ukazuje ho pás pod šachovnicou' : '') + ') zvýši úroveň pozície o 1. Chyba alebo nápoveda ju zníži o dve úrovne a pozícia sa ešte v tejto relácii zopakuje. ' +
      'Body sa počítajú rovnako ako v ostatných režimoch.</p>';
    $('trainPanel').innerHTML = h;
    setMsg(rc.due + rc.newAvail ? 'Klikni na Začať.' : 'Nič nie je na rade.', 'info');
    $('trainNote').hidden = true;
    drawBoard(PGNParser.DEFAULT_FEN, null, [], []);
    $('boardTitle').textContent = MODE_NAMES[T.mode];
    $('turnInfo').hidden = true;
    updateTrainButtons();
  }

  /* ---------- relácia ---------- */
  function startSession(customQueue) {
    if (!S.data) return;
    if (S.settings.engineJudge && Engine.state() === 'failed') Engine.init();   // motor zlyhal pri štarte – skúsi sa znova
    if (!customQueue) T.plan = Repertoire.build(S.data, trainOpts());
    var p = T.plan;
    if (!p.lines.length) return;
    T.blind = !customQueue && blindModeOk() && !!S.settings.blind;
    T.peek = false; T.peeked = false;
    if (T.mode === 'spar') { sparStart(false); return; }
    if (T.mode === 'sprint') { sprintStart(); return; }
    T.active = true;
    T.series = 1; T.seriesK = 1;
    T.stats = { points: 0, bonus: 0, asked: 0, firstOk: 0, streak: 0, best: 0, up: 0, down: 0, fresh: 0 };
    T.log = [];
    T.timeOn = false;
    document.body.classList.add('session');
    updateTrainButtons();                                  // rad tlačidiel je vidno hneď od začiatku relácie
    if (T.mode === 'review' && !customQueue) {
      T.queue = buildReviewQueue(S.settings.reviewMax);
      if (!T.queue.length) { stopSession(); renderSetup(); return; }
      T.qi = -1;
      nextRandom();
    } else if (T.mode === 'random' || T.mode === 'review' || T.mode === 'exam') {
      var n = S.settings.qCount;
      T.series = T.mode === 'random' && !customQueue ? (S.settings.series || 1) : 1;   // pri precvičovaní chýb vždy po jednom ťahu
      if (!customQueue) T.punish = T.mode === 'random' && S.settings.pick === 'punish';      // pri precvičovaní chýb zostáva z predošlej relácie
      var pool = customQueue ? [] : T.punish ? punishPool(p) : T.mode === 'random' ? knownPool(p) : p.pool;
      T.queue = customQueue || (T.series > 1 ? seriesQueue(pool, n, T.series) : randomOrder(pool).slice(0, n ? n : pool.length));
      if (!T.queue.length) { stopSession(); renderSetup(); return; }
      T.qi = -1;
      nextRandom();
    } else {
      var src = lineSource(p);
      T.lines = S.settings.lineOrder === 'rnd' ? shuffle(src.lines.slice()) : src.lines.slice();
      T.askFrom = null;
      if (S.settings.skipShared) {                         // spoločné začiatky sa len prehrajú
        var sp = planShared(T.lines, src.known);
        T.lines = sp.lines; T.askFrom = sp.from;
      }
      T.li = -1;
      nextLine();
    }
  }

  function stopSession() {
    promoClose();
    if (T.lana) lanaClose(true);
    clearTimeout(T.timer); T.laterFn = null;
    Engine.stopAll();
    T.ana = null; T.judgeToken++;
    if (T.sp) T.sp.done = true;
    if (SPR) { clearInterval(SPR.timer); SPR.done = true; }
    var wasBlind = blindOn();
    T.active = false; T.waiting = false; T.busy = false; T.awaitNext = null;
    T.noteMark = null;
    document.body.classList.remove('session');
    clearSel();
    syncBlind();
    if (wasBlind && T.fen) drawBoard(T.fen, T.last, [], []);          // po tréningu naslepo ukáž poslednú pozíciu s figúrkami
  }

  /* --- celý variant / učenie --- */
  function nextLine() {
    T.awaitNext = null;
    T.li++;
    if (T.li >= T.lines.length) { finish(); return; }
    var L = T.L = T.lines[T.li];
    T.item = null;
    T.markNode = null; T.noteMark = null;
    T.cur = L.startIdx; T.repeatUntil = -1; T.rewound = {};
    T.lineStat = { asked: 0, ok: 0 };
    T.peek = false;
    var n = nodeAt(L, T.cur);
    T.fen = n.fen; T.last = n.from ? [n.from, n.to] : null;
    T.qIdx = null; T.expected = null; T.noteOpen = false;
    var af = T.askFrom ? T.askFrom[T.li] : -1;             // prvá otázka línie, keď sa spoločný začiatok len prehrá
    if (af > 0) {
      var head = 'Línia ' + (T.li + 1) + ' z ' + T.lines.length + ' · kapitola ' + L.chapter.index;
      if (blindOn()) {                                     // naslepo: cesta sa neprehráva, zápis ťahov je vpravo
        T.cur = af - 1;
        var nb = nodeAt(L, T.cur);
        T.fen = nb.fen; T.last = nb.from ? [nb.from, nb.to] : null;
        renderTrainBoard();
        setMsg(head + ' – spoločný začiatok je v zápise vpravo.', 'info');
        showNote(null);
        renderProgress();
        later(step, 900);
        return;
      }
      T.cur = Math.max(L.startIdx, af - 1 - 4);            // posledné ťahy pred otázkou sa prehrajú, aby bolo vidno, ako pozícia vznikla
      var ns = nodeAt(L, T.cur);
      T.fen = ns.fen; T.last = ns.from ? [ns.from, ns.to] : null;
      renderTrainBoard();
      setMsg(head + ' – spoločný začiatok sa len prehrá.', 'info');
      showNote(null);
      renderProgress();
      T.busy = true;
      updateTrainButtons();
      later(function () {
        playPath(T.cur + 1, af - 1, 330, function () { T.busy = false; step(); });
      }, 500);
      return;
    }
    renderTrainBoard();
    setMsg('Línia ' + (T.li + 1) + ' z ' + T.lines.length + ' · kapitola ' + L.chapter.index + '.', 'info');
    showNote(null);
    renderProgress();
    later(step, 650);
  }

  function step() {
    var L = T.L, i = T.cur + 1;
    var lastQ = L.questions[L.questions.length - 1];
    if (i > lastQ || i >= L.nodes.length) { lineDone(); return; }
    if (L.questions.indexOf(i) >= 0) { ask(i); return; }
    var nd = L.nodes[i];
    T.fen = nd.fen; T.last = [nd.from, nd.to]; T.cur = i;
    T.noteMark = null;
    T.markNode = T.mode === 'learn' ? nd : null;          // v učení aj šípky autora k súperovmu ťahu
    renderTrainBoard([nd.from, nd.to]);
    if (T.mode === 'learn') showNote(nd);
    renderProgress();
    updateTrainButtons();
    later(step, 600);
  }

  function lineDone() {
    T.waiting = false;
    var ls = T.lineStat;
    var txt = T.mode === 'learn'
      ? 'Línia je prejdená.'
      : 'Línia hotová: ' + ls.ok + ' z ' + ls.asked + ' na prvý pokus.';
    setMsg(txt + (T.li + 1 < T.lines.length ? ' Pokračuj tlačidlom Ďalej (Enter).' : ''), ls.asked && ls.ok === ls.asked ? 'ok' : 'info');
    T.awaitNext = nextLine;
    if (T.blind) { T.peek = true; renderTrainBoard(); }      // naslepo: na konci línie sa pozícia ukáže na kontrolu
    renderProgress();
    updateTrainButtons();
  }

  /* --- náhodná pozícia --- */
  function nextRandom() {
    T.awaitNext = null;
    T.qi++;
    if (T.qi >= T.queue.length) { finish(); return; }
    var q = T.item = T.queue[T.qi];
    T.seriesK = 1;
    var cont = !!q.cont && T.L === q.line && T.cur >= 0 && T.cur < q.i;
    var L = T.L = q.line;
    T.repeatUntil = -1; T.rewound = {};
    T.lineStat = { asked: 0, ok: 0 };
    T.markNode = null; T.noteMark = null; T.noteOpen = false;
    T.peek = false;
    if (blindOn()) {                                       // naslepo: cesta sa neprehráva, zápis ťahov je vpravo
      T.cur = q.i - 1;
      var nb = nodeAt(L, T.cur);
      T.fen = nb.fen; T.last = nb.from ? [nb.from, nb.to] : null;
      T.qIdx = null; T.expected = null;
      showNote(null);
      renderTrainBoard();
      setMsg('Otázka ' + (T.qi + 1) + ' z ' + T.queue.length + ' · kapitola ' + L.chapter.index + ' – zápis ťahov je vpravo.', 'info');
      renderProgress();
      T.busy = true;
      updateTrainButtons();
      later(function () { T.busy = false; ask(q.i); }, 700);
      return;
    }
    if (cont) {                                            // tá istá línia: pokračuje sa z miesta, kde sme skončili
      T.qIdx = null; T.expected = null;
      T.busy = true;
      updateTrainButtons();
      playPath(T.cur + 1, q.i - 1, q.i - 1 - T.cur > 6 ? 220 : 330, function () { T.busy = false; ask(q.i); });
      return;
    }
    var from = q.kind === 'learn' ? -1 : Math.max(-1, q.i - 1 - 4);      // nová línia: známy začiatok sa prehrá celý, aby bolo vidno, na čo nadväzuje
    T.cur = from;
    var n = nodeAt(L, from);
    T.fen = n.fen; T.last = n.from ? [n.from, n.to] : null;
    T.qIdx = null; T.expected = null;
    showNote(null);
    renderTrainBoard();
    setMsg((q.kind === 'learn' ? 'Nová línia' : q.fresh ? 'Nová línia, teraz bez šípok' : 'Otázka ' + (T.qi + 1) + ' z ' + T.queue.length) + ' · kapitola ' + L.chapter.index + ' – sleduj, ako sa pozícia vytvorila.', 'info');
    renderProgress();
    T.busy = true;
    updateTrainButtons();
    playPath(from + 1, q.i - 1, Math.max(140, Math.min(380, Math.round(3600 / Math.max(1, q.i - 1 - from)))), function () { T.busy = false; ask(q.i); });
  }

  /* --- niekoľko ťahov za sebou v náhodnej pozícii --- */
  /* ďalší ťah série: hneď nasledujúci tvoj ťah v tej istej línii (medzi nimi súperova odpoveď), ktorý ešte v relácii nebol */
  function seriesStep(line, i, done) {
    var qs = line.questions, k = qs.indexOf(i);
    if (k < 0 || k + 1 >= qs.length || qs[k + 1] !== i + 2) return -1;
    var key = rKey(line.nodes[qs[k + 1]].parent.fen);
    return T.plan.index[key] && !done[key] && isKnown(key) ? qs[k + 1] : -1;
  }
  function seriesNextIdx() {
    if (T.mode !== 'random' || (T.series || 1) <= 1 || T.seriesK >= T.series) return -1;
    var done = {};
    T.log.forEach(function (e) { done[rKey(e.node.parent.fen)] = 1; });
    return seriesStep(T.L, T.qIdx, done);
  }
  function seriesNext() {
    T.awaitNext = null;
    var j = seriesNextIdx();
    if (j < 0) { nextRandom(); return; }
    T.seriesK++;
    T.markNode = null; T.noteMark = null; T.noteOpen = false;
    T.peek = false;
    showNote(null);
    if (blindOn()) { T.cur = j - 1; ask(j); return; }     // naslepo: súperov ťah je v správe a v zápise vpravo
    T.busy = true;
    updateTrainButtons();
    playPath(T.cur + 1, j - 1, 330, function () { T.busy = false; ask(j); });
  }
  /* --- potrestaj chybu --- */
  var MISTAKE = { 2: ['?', 'chyba', 'Potrestaj ju!'], 4: ['??', 'hrubá chyba', 'Potrestaj ju!'], 6: ['?!', 'nepresnosť', 'Využi ju!'] };
  /* chyba súpera: jeho ťah so značkou ?, ?? alebo ?! */
  function mistakeOf(n) {
    if (!n || !n.parent || n.isNull || n.color === S.settings.color) return null;
    return n.nags.indexOf(4) >= 0 ? MISTAKE[4] : (n.nags.indexOf(2) >= 0 ? MISTAKE[2] : (n.nags.indexOf(6) >= 0 ? MISTAKE[6] : null));
  }
  /* tvoje ťahy hneď po chybe súpera, každá pozícia raz; prechádzajú sa línie, lebo do tej istej pozície sa dá prísť aj bez chyby */
  function punishPool(p) {
    var seen = {}, out = [];
    linesKnownFirst(p).forEach(function (L) {
      L.questions.forEach(function (i) {
        var prev = L.nodes[i].parent, key = rKey(prev.fen);
        if (seen[key] || !mistakeOf(prev) || !isKnown(pKey(prev.fen))) return;
        seen[key] = 1;
        out.push({ line: L, i: i, key: key });
      });
    });
    return out;
  }

  /* Poradie, v akom sa berú pozície do Náhodnej pozície. Rovnomerne: obyčajné zamiešanie. Slabé miesta: náhodné poradie,
     v ktorom má pozícia s väčšou váhou väčšiu šancu byť skôr (vážený výber bez opakovania); silné pozície nevypadnú. */
  function randomOrder(pool) {
    if (S.settings.pick === 'even') return shuffle(pool.slice());
    var recs = pgLoad().recs, now = Date.now();
    return pool.map(function (q) { return { q: q, r: -Math.log(1 - Math.random()) / Progress.weight(recs[pKey(q.line.nodes[q.i].parent.fen)], now) }; })
      .sort(function (a, b) { return a.r - b.r; }).map(function (x) { return x.q; });
  }
  /* zoznam pozícií pre sériu: pozícia, ktorú už prejde skoršia séria, sa nevyberie druhýkrát */
  function seriesQueue(pool, n, len) {
    var covered = {}, out = [], rest = [];
    function keys(q) {                                     // pozície, ktoré séria od q prejde (rovnako ako počas relácie)
      var ks = [q.key], i = q.i;
      for (var s = 1; s < len; s++) {
        i = seriesStep(q.line, i, covered);
        if (i < 0) break;
        ks.push(rKey(q.line.nodes[i].parent.fen));
      }
      return ks;
    }
    function take(q) { out.push(q); keys(q).forEach(function (k) { covered[k] = 1; }); }
    function back(q) {                                     // pri konci línie začni skôr, aby vylosovaná pozícia bola posledným ťahom série
      var miss = len - keys(q).length, qs = q.line.questions, k = qs.indexOf(q.i), r = q;
      while (!T.punish && miss > 0 && k > 0 && qs[k - 1] === qs[k] - 2) {
        var key = rKey(q.line.nodes[qs[k - 1]].parent.fen);
        if (covered[key] || !T.plan.index[key] || !isKnown(key)) break;
        k--; miss--;
        r = { line: q.line, i: qs[k], key: key };
      }
      return r;
    }
    randomOrder(pool).forEach(function (q0) {          // najprv pozície, ktorých celá séria je nová
      if ((n && out.length >= n) || covered[q0.key]) return;
      var q = back(q0), ks = keys(q), clash = false;
      for (var s = 1; s < ks.length; s++) if (covered[ks[s]]) clash = true;
      if (clash) rest.push(q); else take(q);
    });
    rest.forEach(function (q) { if ((!n || out.length < n) && !covered[q.key]) take(q); });   // potom zvyšok (séria sa skončí skôr)
    return out;
  }
  function seriesLabel(sep) { return T.mode === 'random' && (T.series || 1) > 1 ? sep + 'ťah ' + T.seriesK + ' z ' + T.series : ''; }

  function playPath(a, b, delay, cb) {
    var i = a;
    (function tick() {
      if (i > b) { cb(); return; }
      var nd = T.L.nodes[i];
      T.fen = nd.fen; T.last = [nd.from, nd.to]; T.cur = i;
      renderTrainBoard([nd.from, nd.to]);
      i++;
      later(tick, delay);
    })();
  }

  /* ---------- čas na ťah ----------
     Čas odpovede beží, len keď je hráč naozaj na ťahu. Stojí, keď je program na pozadí (iná karta, minimalizované okno),
     keď motor posudzuje ťah a keď sa prehráva cesta do pozície. T.askTime je posunutý začiatok: čas = teraz − T.askTime. */
  function clockRuns() { return T.active && T.waiting && !T.busy && !T.lana && !document.hidden; }
  function clockMs() { return (T.clockStop || Date.now()) - T.askTime; }
  /* rozhoduje pri tejto otázke čas o úrovni pozície? (naslepo, pri ukážke nového ťahu a pri opakovaní po chybe nie) */
  function timeMatters() {
    if (T.learnQ || T.isRepeat || T.blind || !T.expected) return false;
    if (T.mode !== 'review' && T.mode !== 'line' && T.mode !== 'random' && T.mode !== 'exam') return false;
    return Progress.timeCounts(pgLoad().recs[pKey(T.expected.parent.fen)], endOfToday());
  }
  function clockSync() {
    var asked = T.active && T.waiting, run = clockRuns();
    if (asked) {
      if (run && T.clockStop) { T.askTime += Date.now() - T.clockStop; T.clockStop = 0; }
      else if (!run && !T.clockStop) T.clockStop = Date.now();
    }
    /* pás pod šachovnicou ubúda plynulo jedným prechodom CSS – nič sa neprepisuje ani neposúva */
    var el = $('timeBar'), fill = el.firstChild;
    /* pás je vidno, len kým čas rozhoduje: po prvom chybnom ťahu, nápovede či pohľade na pozíciu už úroveň nestúpne */
    var show = asked && T.timeOn && !!S.settings.timeBar && T.att === 0 && !T.hint && !T.peeked && !T.revealed &&
      (T.mode === 'review' || T.mode === 'line' || T.mode === 'random' || T.mode === 'exam'), total = fastMs();
    var key = show ? [T.askTime, T.clockStop ? 'stop' : 'run', total].join('|') : '';
    if (key === T.barKey) return;
    T.barKey = key;
    fill.style.transition = 'none';
    if (!show) { el.className = 'timebar'; el.title = ''; fill.style.transform = 'scaleX(0)'; return; }
    var left = Math.max(0, total - clockMs());
    el.className = 'timebar on';
    el.title = 'Čas na ťah: ' + fastSecs() + ' s. Správna odpoveď na prvý pokus do tohto času zvýši úroveň pozície o 1.';
    fill.style.transform = 'scaleX(' + (left / total) + ')';
    if (run && left > 0) {
      void fill.offsetWidth;                               // prechod začne od aktuálnej šírky
      fill.style.transition = 'transform ' + Math.round(left) + 'ms linear';
      fill.style.transform = 'scaleX(0)';
    }
  }
  function slowText(ms) { return ms < 99500 ? Math.round(ms / 1000) + ' s' : Math.round(ms / 60000) + ' min'; }

  /* --- otázka --- */
  function ask(i) {
    var L = T.L;
    T.qIdx = i;
    T.expected = L.nodes[i];
    T.entry = T.plan.index[rKey(T.expected.parent.fen)];
    T.att = 0; T.hint = false; T.revealed = false; T.wrong = [];
    T.isRepeat = i <= T.repeatUntil;
    T.learnQ = T.mode === 'learn' || !!(T.item && T.item.kind === 'learn');
    T.waiting = true; T.noteOpen = false;
    T.peek = false; T.peeked = false;
    T.askTime = Date.now(); T.clockStop = 0;
    T.timeOn = timeMatters();
    var prev = nodeAt(L, i - 1);
    T.fen = prev.fen; T.last = prev.from ? [prev.from, prev.to] : null;
    T.noteMark = null;
    T.markNode = T.learnQ && prev.parent ? prev : null;
    renderTrainBoard();
    if (T.learnQ) {
      setMsg(T.mode === 'learn' ? 'Zahraj ťah podľa fialovej šípky.' : 'Nový ťah – zapamätaj si ho a zahraj podľa fialovej šípky.', 'info');
      if (T.mode !== 'learn') showNote(prev.parent ? prev : null);
    } else {
      var bl = blindOn(), mis = T.punish && T.mode === 'random' ? mistakeOf(prev) : null;
      setMsg((mis ? 'Súper zahral ' + moveLabel(prev, true) + mis[0] + ' – ' + mis[1] + '. ' + mis[2] + ' ' : bl && prev.parent && prev.color !== S.settings.color ? 'Súper zahral ' + moveLabel(prev, true) + '. ' : '') +
        (T.isRepeat ? 'Opakovanie: ' : '') + 'Tvoj ťah' + (bl ? ' naslepo' : '') +
        (T.mode === 'random' || T.mode === 'review' || T.mode === 'exam' ? ' (otázka ' + (T.qi + 1) + ' z ' + T.queue.length + seriesLabel(' · ') + ')' : '') + '.' +
        (bl && T.mode === 'random' ? ' Zápis ťahov je vpravo.' : '') +
        (bl && !T.stats.asked && !T.isRepeat ? ' Klikni na pole, z ktorého ťaháš, a potom na cieľové pole.' : ''), 'ask');
      if (T.mode !== 'sprint') showNote(null);
    }
    var me = $('trainMsg');                                // text otázky – po správnom ťahu sa naň vráti (napr. po hlásení o nemožnom ťahu)
    T.askMsg = { t: me.textContent, k: me.className.replace('train-msg', '').trim() };
    renderProgress();
    updateTrainButtons();
  }

  /* šípky a krúžky autora z PGN (uzol markNode alebo otvorená poznámka) + fialová šípka ťahu, ktorý treba zahrať */
  function markSrc() { return T.mode === 'spar' || T.mode === 'sprint' ? null : (T.noteMark || T.markNode); }
  function trainArrows() {
    var m = blindHidden() ? null : markSrc(), a = m && m.arrows ? m.arrows.slice() : [];
    if (T.waiting && T.expected && (T.learnQ || T.revealed)) a.push({ c: 'V', f: T.expected.from, t: T.expected.to });
    return a;
  }
  function trainSquares() {
    var m = blindHidden() ? null : markSrc(), s = m && m.squares ? m.squares.slice() : [];
    if (T.waiting && T.hint && !T.revealed && T.expected) s.push({ c: 'V', sq: T.expected.from });
    return s;
  }

  function renderTrainBoard(anim) {
    if (T.lana) {                                          // analýza počas učenia – čistá šachovnica
      drawBoard(T.fen, T.last, [], []);
      if (anim) animateMove(anim[0], anim[1]);
      if (Input.sel) markSel(Input.sel);
      return;
    }
    syncBlind();
    drawBoard(T.fen, T.last, trainArrows(), trainSquares());
    if (anim) animateMove(anim[0], anim[1]);
    if (Input.sel) markSel(Input.sel);
    var L = T.L;
    if (T.mode === 'sprint' && SPR && T.active) {
      $('boardTitle').textContent = 'Šprint · ' + clockText(sprintLeft()) + ' · správne ' + SPR.count;
      $('turnInfo').hidden = false;
      $('turnInfo').textContent = T.waiting ? 'na ťahu si ty (' + sideName(S.settings.color) + ')' : '';
      return;
    }
    if (T.mode === 'spar' && T.sp && T.active) {
      $('boardTitle').textContent = 'Sparing · kap. ' + L.chapter.index + ' · ťah ' + T.sp.pMoves + ' z ' + T.sp.target;
      $('turnInfo').hidden = false;
      $('turnInfo').textContent = T.waiting ? 'na ťahu si ty (' + sideName(S.settings.color) + ')' : (T.busy ? 'motor premýšľa\u2026' : '');
      return;
    }
    if (T.active && L) {
      var where = (T.mode === 'random' || T.mode === 'review' || T.mode === 'exam')
        ? 'otázka ' + (T.qi + 1) + '/' + T.queue.length + seriesLabel(' · ')
        : 'línia ' + (T.li + 1) + '/' + T.lines.length;
      $('boardTitle').textContent = MODE_NAMES[T.mode] + ' · kap. ' + L.chapter.index + ' · ' + where;
      $('turnInfo').hidden = false;
      $('turnInfo').textContent = T.waiting ? 'na ťahu si ty (' + sideName(S.settings.color) + ')' : '';
    }
  }

  /* ---------- premena pešiaka: okienko s výberom figúry ----------
     Platí vo všetkých režimoch. Klik mimo figúr alebo Esc ťah zruší, pešiak zostane na svojom poli. */
  var PROMO = [['q', 'Q', 'dáma'], ['n', 'N', 'jazdec'], ['r', 'R', 'veža'], ['b', 'B', 'strelec']];
  function promoOpen() { return !$('promoBox').hidden; }
  function promoClose() { var b = $('promoBox'); if (!b.hidden) { b.hidden = true; b.innerHTML = ''; } }
  function promoAsk(from, to, color) {
    var o = orientation(), f = to.charCodeAt(0) - 97, r = +to[1];
    var col = o === 'w' ? f : 7 - f, row = o === 'w' ? 8 - r : r - 1, box = $('promoBox');
    box.innerHTML = PROMO.map(function (p, k) {
      return '<button type="button" data-p="' + p[0] + '" title="' + p[2] + '" aria-label="' + p[2] + '" style="left:' + col * 12.5 + '%;top:' + (row === 0 ? k : 7 - k) * 12.5 + '%"><span class="pc ' + color + p[1] + '"></span></button>';
    }).join('');
    function pick(e) {
      var b = e.target.closest('button');
      promoClose();
      if (b) onUserMove(from, to, b.dataset.p);
    }
    /* vyberá sa stlačením, nie pustením: pustenie patrí ešte ťahu pešiakom, ktorý okienko otvoril */
    box.onpointerdown = function (e) { e.preventDefault(); e.stopPropagation(); pick(e); };
    box.onclick = function (e) { e.stopPropagation(); if (e.detail === 0 && e.target.closest('button')) pick(e); };   // Enter na klávesnici
    box.hidden = false;
  }

  /* ---------- zahraný ťah ---------- */
  function onUserMove(from, to, promoP) {
    if (!promoP && (to[1] === '8' || to[1] === '1') && canInput()) {
      var pc = new Chess(boardFen()), pp = pc.get(from);
      if (pp && pp.type === 'p' && pc.moves({ square: from, verbose: true }).some(function (m) { return m.to === to; })) { promoAsk(from, to, pp.color); return; }
    }
    if (T.mode === 'view') { viewMove(from, to, promoP); return; }
    if (T.mode === 'spar') { sparUserMove(from, to, promoP); return; }
    if (T.lana) { lanaMove(from, to, promoP); return; }
    if (!T.active || !T.waiting || T.busy) return;
    var c = new Chess(T.fen);
    var piece = c.get(from), promo = promoP;
    var mv = c.move(promo ? { from: from, to: to, promotion: promo } : { from: from, to: to });
    if (!mv) {                                                     // nelegálny ťah – figúrka sa vráti
      if (blindHidden()) setMsg('Ťah ' + from + '–' + to + ' nie je v tejto pozícii možný. Skús znova – pokus sa nepočíta.', 'warn');
      renderTrainBoard(); return;
    }
    var uci = mv.from + mv.to + (mv.promotion || '');
    var res = Repertoire.classify(T.entry, uci, T.plan.chessable);
    var exp = T.expected;
    var label = moveLabel({ san: mv.san, color: mv.color, moveNumber: exp.moveNumber }, true);

    if (T.learnQ || T.revealed) {
      if (uci === exp.uci || res.kind === 'ok') { resolve(uci, mv.san); return; }
      flashBad(from, to);
      setMsg('Zahraj ťah podľa fialovej šípky: ' + moveLabel(exp, true) + '.', 'warn');
      return;
    }
    if (res.kind === 'ok') { resolve(uci, mv.san); return; }
    if (res.kind === 'side') {
      flashBad(from, to, true);
      setMsg(label + ' je v PGN len v podvariante (vysvetlenie autora), nie v príprave. Skús ťah z hlavného variantu – pokus sa nepočíta.', 'warn');
      if (res.move && res.move.comments.length) showNoteText('K ťahu ' + label + ' autor píše:', res.move.comments);
      return;
    }
    if (res.kind === 'unknown' && engineOn()) {
      var tok = ++T.judgeToken, fenBefore = T.fen;
      T.busy = true;
      drawBoard(c.fen(), [from, to], [], []);
      setMsg(label + ' – motor posudzuje ťah\u2026', 'info');
      updateTrainButtons();
      engineJudge(fenBefore, exp.uci, uci).then(function (r) {
        if (tok !== T.judgeToken || !T.active || T.expected !== exp) return;
        T.busy = false;
        if (r && r.loss <= 40) {
          flashBad(from, to, true);
          setMsg(label + ' je dobrý ťah – podľa motora ' + (r.loss < 5 ? 'rovnako dobrý ako' : 'len o ' + fmtNum(r.loss) + ' slabší ako') +
            ' ťah z prípravy. Nie je to však tvoja príprava – skús ťah z repertoáru. Pokus sa nepočíta.', 'warn');
          updateTrainButtons();
          return;
        }
        wrongMove(from, to, mv, label, res, r ? ' Podľa motora je o ' + fmtNum(r.loss) + ' slabší ako ťah z prípravy.' : '');
      });
      return;
    }
    wrongMove(from, to, mv, label, res, '');
  }

  function wrongMove(from, to, mv, label, res, extra) {
    if (T.mode === 'sprint') { flashBad(from, to); sprintError(mv, label, res); return; }
    T.att++;
    if (!T.wrong.some(function (x) { return x.san === mv.san; })) T.wrong.push({ san: mv.san, label: label, comments: res.move ? res.move.comments : [] });
    flashBad(from, to);
    if (T.att === 1 && T.mode !== 'exam') {
      setMsg(label + ' – to nie je ťah z prípravy.' + extra + ' Skús ešte raz.', 'bad');
    } else {
      reveal();
    }
    updateTrainButtons();
  }

  function reveal() {
    T.revealed = true;
    if (T.blind) T.peek = true;                            // naslepo: po chybe sa pozícia ukáže
    setMsg('Správny ťah je ' + moveLabel(T.expected, true) + '. Zahraj ho na šachovnici.', 'bad');
    var w = T.wrong.filter(function (x) { return x.comments.length; })[0];
    if (w) showNoteText('K ťahu ' + w.label + ' autor píše:', w.comments);
    renderTrainBoard();
    updateTrainButtons();
  }

  /* opakovanie po líniách: chybná pozícia sa vráti ako opravná skupina svojej línie – až po ďalšej skupine */
  function runEndIdx(q, from) { var j = from + 1; while (j < q.length && q[j].cont) j++; return j; }
  function insertRetry(item) {
    var q = T.queue, it = { line: item.line, i: item.i, key: item.key, kind: 'test', requeued: true, retry: true, cont: false };
    for (var s = T.qi + 1; s < q.length; s++) {
      if (q[s].retry && !q[s].cont && q[s].line === item.line) {       // opravná skupina tejto línie už čaká
        var e = runEndIdx(q, s), grp = q.slice(s, e);
        grp.push(it);
        grp.sort(function (a, b) { return a.i - b.i; });
        grp.forEach(function (g, k) { g.cont = k > 0; });
        Array.prototype.splice.apply(q, [s, e - s].concat(grp));
        return;
      }
    }
    var e1 = runEndIdx(q, T.qi), e2 = e1 < q.length ? runEndIdx(q, e1) : e1;
    q.splice(e2, 0, it);
  }

  function resolve(uci, playedSan) {
    var exp = T.expected, L = T.L;
    T.waiting = false;
    clearSel();
    var kind;
    if (T.learnQ) kind = 'learn';
    else if (T.isRepeat) kind = 'repeat';
    else if (T.revealed) kind = 'bad';
    else if (T.hint || T.peeked) kind = 'hint';
    else if (T.att === 0) kind = 'ok';
    else kind = 'ok2';

    var pts = 0, bonus = 0, st = T.stats;
    if (kind !== 'learn' && kind !== 'repeat') {
      st.asked++; T.lineStat.asked++;
      if (kind === 'ok') {
        pts = 3; st.firstOk++; T.lineStat.ok++; st.streak++;
        if (st.streak > st.best) st.best = st.streak;
        if (st.streak % 10 === 0) { bonus = 5; st.bonus += 5; }
      } else {
        st.streak = 0;
        if (kind === 'ok2') pts = 1;
      }
      st.points += pts + bonus;
      if (T.mode !== 'sprint') st.rank = (st.rank || 0) + rbAdd(pKey(exp.parent.fen), pts);
      if (T.mode !== 'sprint') ptsAdd(pts + bonus);          // body sa ukladajú hneď po odpovedi (karta Pokrok)
      var msAns = clockMs();
      var px = T.blind ? null : pgApply(pKey(exp.parent.fen), kind, msAns, T.wrong.map(function (x) { return x.san; }));   // naslepo úrovne pozícií nemení
      if (px && px.change > 0) st.up++; else if (px && px.change < 0) st.down++;
      var slow = !!px && kind === 'ok' && !px.change && T.timeOn && msAns > fastMs();   // správne, ale pomaly – len preto úroveň nestúpla
      if (slow) {
        st.slow = (st.slow || 0) + 1;
        if (px.rec.d <= endOfToday()) st.slowToday = (st.slowToday || 0) + 1;   // z úrovne 0 → na rade ešte dnes
      }
      mvAnswer();
      T.log.push({
        kind: kind, pts: pts + bonus, line: L, i: T.qIdx, node: exp, lvl: px ? px.rec.l : null,
        chapter: L.chapter.index, wrong: T.wrong.map(function (x) { return x.label; }), ms: msAns, slow: slow
      });
    } else if (kind === 'learn') {
      var lx = pgApply(pKey(exp.parent.fen), 'learn', 0);
      if (lx.isNew) { st.fresh++; if (T.mode === 'review' && T.item && T.item.last) newLineStart(T.item.last); pgSave(); }
    }
    updateReviewBadge();

    var alt = uci !== exp.uci;
    T.fen = exp.fen; T.last = [exp.from, exp.to]; T.cur = T.qIdx;
    T.noteMark = null;
    T.markNode = exp;                                      // po odpovedi šípky autora k zahranému ťahu
    if (blindOn() && T.mode === 'random') T.peek = true;   // naslepo: po odpovedi sa pozícia ukáže na kontrolu
    renderTrainBoard(alt ? [exp.from, exp.to] : null);
    if (T.mode === 'sprint') { setMsg('Správne! (' + (SPR.count + 1) + ')', 'ok'); sprintCorrect(); return; }

    /* správny ťah text pod šachovnicou neprepisuje – body sú vpravo v priebehu (menej blikania).
       Správa sa ukáže len vtedy, keď niečo hovorí: druhý pokus, nápoveda, chyba, iný ťah z prípravy. */
    /* po chybe (druhý pokus, nápoveda, ukázaný ťah) sa poznámka k správnemu ťahu ukáže sama; v skúške poznámky nie sú.
       Pohľad na pozíciu pri hre naslepo chybou nie je – hráč ťah vedel, len potreboval vidieť šachovnicu. */
    var autoNote = false, missed = kind === 'bad' || kind === 'ok2' || (kind === 'hint' && T.hint);
    if (T.learnQ) showNote(exp);
    else if (missed && T.mode !== 'exam' && mistakeNote(exp)) { T.noteOpen = true; autoNote = true; }
    else T.noteOpen = false;
    var quiet = kind === 'ok' || kind === 'learn' || kind === 'repeat';
    var alts = alt ? 'Aj ' + dispSan(playedSan) + ' je v príprave – pokračujeme ťahom ' + moveLabel(exp, true) + '.' : '';
    if (quiet) { if (alts) setMsg(alts, 'ok'); else if (T.askMsg) setMsg(T.askMsg.t, T.askMsg.k); }
    else {
      var msg = {
        ok2: 'Správne na druhý pokus. +1',
        hint: T.peeked && !T.hint ? 'Správne, ale s pohľadom na pozíciu. +0' : 'Správne, s nápovedou. +0',
        bad: 'Zapamätaj si: ' + moveLabel(exp, true) + '.'
      }[kind];
      var lineWait = autoNote && T.mode === 'line';         // v Celom variante sa po poznámke pokračuje tlačidlom Ďalej
      setMsg(msg + (alts ? ' ' + alts : '') + (autoNote ? (phone() ? ' Poznámka k ťahu je pod šachovnicou' : ' Poznámka k ťahu je vpravo') + (lineWait ? ' – pokračuj tlačidlom Ďalej (Enter).' : '.') : ''), kind === 'bad' ? 'bad' : 'warn');
    }
    renderProgress();
    updateTrainButtons();

    var hasNote = !!(exp.after.length || exp.before.length);
    var hasMarks = !!(exp.arrows.length || exp.squares.length);   // šípky autora treba chvíľu vidieť
    if (T.mode === 'random' || T.mode === 'review' || T.mode === 'exam') {
      if (T.mode === 'review' && kind !== 'ok' && kind !== 'learn' && T.item && !T.item.requeued) insertRetry(T.item);
      var nx = T.queue[T.qi + 1], goesOn = !!(nx && nx.cont && nx.line === L);   // ďalšia otázka pokračuje v tej istej línii
      var more = seriesNextIdx() >= 0, nextFn = more ? seriesNext : nextRandom;    // séria: súper odpovie a hráš ďalší ťah
      if (more) goesOn = true;
      if (kind === 'learn') {
        if (hasNote) { T.awaitNext = nextRandom; setMsg('Zapamätaj si: ' + moveLabel(exp, true) + '. Prečítaj si poznámku a pokračuj tlačidlom Ďalej (Enter).', 'ok'); }
        else later(nextRandom, hasMarks ? 1500 : 900);
      } else if (kind === 'ok') later(nextFn, T.blind ? 1800 : (hasMarks ? 1300 : (goesOn ? 450 : 1000)));
      else T.awaitNext = nextFn;
      renderProgress();
      updateTrainButtons();
      return;
    }
    if (T.mode === 'learn' && hasNote) {
      T.awaitNext = step;
      setMsg('Áno. Prečítaj si poznámku a pokračuj tlačidlom Ďalej (Enter).', 'ok');
      updateTrainButtons();
      return;
    }
    var needRewind = T.mode === 'line' && S.settings.rewind && (kind === 'bad' || kind === 'ok2' || kind === 'hint') && !T.rewound[T.qIdx];
    if (autoNote && T.mode === 'line') {                    // čas na prečítanie poznámky
      T.awaitNext = function () {
        var me = $('trainMsg');                             // výzva na Ďalej už neplatí
        me.textContent = me.textContent.replace(' – pokračuj tlačidlom Ďalej (Enter).', '.');
        if (needRewind) rewind(250); else step();
      };
      updateTrainButtons();
      return;
    }
    if (needRewind) { rewind(); return; }
    later(step, (kind === 'ok' || kind === 'learn' || kind === 'repeat') && !hasMarks ? 500 : 1300);
  }

  function rewind(delay) {
    var qs = T.L.questions, k = qs.indexOf(T.qIdx);
    var back = qs[Math.max(0, k - 2)];
    T.rewound[T.qIdx] = true;
    T.repeatUntil = T.qIdx;
    if (back === T.qIdx) { later(step, delay || 1300); return; }
    var bn = T.L.nodes[back];
    later(function () {
      setMsg('Zopakuj si to ešte raz – od ťahu ' + moveLabel(bn, true) + '. Opakovanie sa do bodov nepočíta.', 'info');
      T.cur = back - 1;
      var n = nodeAt(T.L, T.cur);
      T.fen = n.fen; T.last = n.from ? [n.from, n.to] : null;
      T.markNode = null; T.noteMark = null;
      T.peek = false;
      renderTrainBoard();
      later(step, 900);
    }, delay || 1500);
  }

  /* ---------- tlačidlá pod šachovnicou ---------- */
  function doHint() {
    if (!T.waiting || T.learnQ || T.revealed || T.busy || T.mode === 'exam') return;
    if (!T.hint) {
      T.hint = true;
      setMsg('Nápoveda: ťahá sa figúrkou na poli ' + T.expected.from + '. Za tento ťah už nebudú body.', 'warn');
      renderTrainBoard();
    } else {
      reveal();
    }
    updateTrainButtons();
  }

  function noteNodeNow() {
    if (!T.L) return null;
    if (T.mode === 'spar') return T.sp ? (T.sp.lastBook || nodeAt(T.L, T.sp.startIdx)) : null;
    return T.waiting ? nodeAt(T.L, T.qIdx - 1) : nodeAt(T.L, T.cur);
  }
  function doNote() {
    if (!T.active && !T.ana) return;
    T.noteOpen = !T.noteOpen;
    var onBoard = T.active && T.mode !== 'spar';           // k poznámke sa ukážu aj šípky autora
    if (!T.noteOpen) { T.noteMark = null; showNote(null); if (onBoard) renderTrainBoard(); updateTrainButtons(); return; }
    var n = noteNodeNow();
    showNote(n, true);
    if (onBoard) { T.noteMark = n; renderTrainBoard(); }
    updateTrainButtons();
  }

  function doPath() {
    if (!T.waiting || T.busy) return;
    var target = T.qIdx;
    var keep = { fen: T.fen, last: T.last, cur: T.cur, mark: T.markNode, note: T.noteMark };
    T.markNode = null; T.noteMark = null;
    T.busy = true;
    clearSel();
    updateTrainButtons();
    var root = T.L.chapter.root;
    T.fen = root.fen; T.last = null;
    renderTrainBoard();
    later(function () {
      playPath(0, target - 1, 230, function () {
        T.fen = keep.fen; T.last = keep.last; T.cur = keep.cur;
        T.markNode = keep.mark; T.noteMark = keep.note;
        T.busy = false;
        renderTrainBoard();
        updateTrainButtons();
      });
    }, 300);
  }

  /* ---------- analýza počas učenia ----------
     Učenie sa zastaví v rozohranej pozícii, hráč ťahá za obe strany (aj mimo repertoáru) a motor ukazuje
     tri najlepšie ťahy. Tlačidlom Späť do učenia sa vráti presne tam, kde učenie stálo. */
  function lanaOk() { return T.active && T.mode === 'learn' && !T.busy; }
  function lanaOpen() {
    if (T.lana || !lanaOk()) return;
    var me = $('trainMsg');
    T.lana = { fen0: T.fen, last0: T.last, moves: [], resume: T.laterFn,
               keep: { mark: T.markNode, note: T.noteMark, msg: me.textContent, cls: me.className.replace('train-msg', '').trim() } };
    clearTimeout(T.timer); T.laterFn = null;
    T.markNode = null; T.noteMark = null;
    clearSel();
    if (Engine.state() === 'off' || Engine.state() === 'failed') Engine.init();
    lanaShow();
  }
  function lanaShow() {
    var A = T.lana, lm = A.moves[A.moves.length - 1];
    T.fen = lm ? lm.fen : A.fen0;
    T.last = lm ? [lm.from, lm.to] : A.last0;
    renderTrainBoard();
    $('boardTitle').textContent = 'Učenie · analýza · kap. ' + T.L.chapter.index;
    $('turnInfo').hidden = false;
    $('turnInfo').textContent = 'na ťahu ' + sideName(T.fen.split(' ')[1]);
    var ch = new Chess(T.fen);
    var txt = A.moves.length
      ? 'Analýza: ' + A.moves.map(function (m, k) { return moveLabel(m, k === 0); }).join(' ')
      : 'Analýza pozície z učenia. Ťahaj za obe strany alebo klikni na ťah v analýze vpravo.';
    if (ch.in_checkmate()) txt += ' – mat.';
    else if (ch.game_over()) txt += ' – remíza.';
    setMsg(txt, 'info');
    anaSetPosition(T.fen, true);
    updateTrainButtons();
  }
  function lanaMove(from, to, promo, quiet) {
    var A = T.lana, c = new Chess(T.fen);
    var piece = c.get(from);
    if (!promo && piece && piece.type === 'p' && (to[1] === '8' || to[1] === '1')) promo = 'q';
    var mn = +T.fen.split(' ')[5];
    var mv = c.move(promo ? { from: from, to: to, promotion: promo } : { from: from, to: to });
    if (!mv) { renderTrainBoard(); return false; }
    A.moves.push({ san: mv.san, color: mv.color, moveNumber: mn, from: mv.from, to: mv.to, fen: c.fen() });
    if (quiet) { T.fen = c.fen(); T.last = [mv.from, mv.to]; }
    else lanaShow();
    return true;
  }
  function lanaBack() {
    if (!T.lana || !T.lana.moves.length) return;
    T.lana.moves.pop(); clearSel(); lanaShow();
  }
  function lanaClose(silent) {
    var A = T.lana;
    if (!A) return;
    T.lana = null;
    clearSel();
    AN.forced = false; anaSetPosition(null, false);
    T.fen = A.fen0; T.last = A.last0;
    T.markNode = A.keep.mark; T.noteMark = A.keep.note;
    if (silent) return;
    renderTrainBoard();
    setMsg(A.keep.msg, A.keep.cls);
    updateTrainButtons();
    if (A.resume) later(A.resume, 400);                    // dokončí krok, ktorý bol pri otvorení analýzy rozbehnutý
  }

  function doPeek() {
    if (!blindOn() || !T.waiting || T.busy || T.revealed) return;
    T.peek = !T.peek;
    clearSel();
    if (T.peek) { T.peeked = true; setMsg('Pozícia je zobrazená. Za tento ťah už nebudú body.', 'warn'); }
    else setMsg('Figúrky sú znova skryté. Tvoj ťah.', 'ask');
    renderTrainBoard();
    updateTrainButtons();
  }

  function doNext() {
    if (T.awaitNext) { var f = T.awaitNext; T.awaitNext = null; updateTrainButtons(); f(); }
  }

  function updateTrainButtons() {
    clockSync();                                           // každá zmena stavu: hodiny a pás s časom
    var su = T.mode !== 'view' && !T.active && !T.ana, was = document.body.classList.contains('setup');
    document.body.classList.toggle('setup', su);          // nastavenie režimu alebo výsledok (na telefóne je panel hore)
    if (su !== was && phone()) window.scrollTo(0, 0);
    if (T.mode === 'view') return;
    /* rad tlačidiel je vidno len vtedy, keď sa dá niečo stlačiť (počas relácie, po šprinte a sparingu); miesto preň zostáva */
    $('trainBar').classList.toggle('off', !T.active && !T.awaitNext && !T.ana && !T.lana);
    var la = !!T.lana, lrn = T.mode === 'learn';
    ['tHint', 'tNote', 'tPath', 'tNext', 'tStop'].forEach(function (id) { $(id).hidden = la; });
    $('tHint').hidden = la || lrn;                          // v učení je nápoveda zbytočná – ťah ukazuje šípka
    $('tAna').hidden = !lrn;
    $('tAna').disabled = !la && !lanaOk();
    $('tAna').textContent = la ? 'Späť do učenia' : 'Analýza';
    $('tAna').classList.toggle('primary', la);
    $('tAnaBack').hidden = !la;
    $('tAnaBack').disabled = !la || !T.lana.moves.length;
    if (la) { $('tPeek').hidden = true; return; }
    var w = T.active && T.waiting && !T.busy;
    var spr = T.mode === 'sprint';
    var exm = T.mode === 'exam';
    $('tHint').disabled = !w || T.learnQ || T.revealed || T.mode === 'spar' || spr || exm;
    $('tHint').textContent = T.hint ? 'Ukáž ťah' : 'Nápoveda';
    var bl = blindOn();
    $('tPath').disabled = !w || spr || (bl && !T.peek);
    $('tPeek').hidden = !bl;
    $('tPeek').disabled = !w || T.revealed;
    $('tPeek').textContent = T.peek && !T.revealed && T.waiting ? 'Skry figúrky' : 'Ukáž pozíciu';
    var noteNode = (T.active || T.ana) ? noteNodeNow() : null;
    var hasNote = !!(noteNode && ((noteNode.parent ? noteNode.after.concat(noteNode.before) : noteNode.intro || []).length));
    $('tNote').disabled = !(T.active || T.ana) || T.busy || !hasNote || T.learnQ || spr || exm;
    $('tNote').classList.toggle('on', T.noteOpen);
    $('tNext').disabled = !T.awaitNext;
    $('tStop').disabled = !T.active;
  }

  /* ---------- poznámky ---------- */
  function noteBox(html) {
    var el = $('trainNote');
    el.innerHTML = '<div class="sect">Poznámka</div>' + html;
    el.hidden = T.mode === 'view';
    el.scrollTop = 0;
  }
  function showNote(n, forced) {
    if (!n && T.mode === 'exam') { $('trainNote').hidden = true; return; }     // v skúške poznámky nie sú
    if (!n) {
      noteBox(T.mode === 'learn'
        ? '<span class="empty">Poznámky k ťahom sa zobrazia tu.</span>'
        : '<span class="empty">Poznámka z PGN sa ukáže po chybe alebo po kliknutí na tlačidlo Poznámka.</span>');
      return;
    }
    var list = n.parent ? n.before.concat(n.after) : (n.intro || []);
    if (!list.length) {
      if (forced || T.mode === 'learn') noteBox('<span class="empty">K ťahu ' + esc(n.parent ? moveLabel(n, true) : 'začiatku') + ' nie je poznámka.</span>');
      return;
    }
    noteBox((n.parent ? '<p class="note-head">' + esc(moveLabel(n, true)) + '</p>' : '') +
      '<p>' + list.map(fmtComment).join('</p><p>') + '</p>');
  }
  /* poznámka po chybe: text autora k správnemu ťahu a to, čo autor píše o ťahu, ktorý hráč zahral */
  function mistakeNote(exp) {
    var list = exp.before.concat(exp.after), h = '';
    var w = T.wrong.filter(function (x) { return x.comments.length; })[0];
    if (!list.length && !w) return false;
    if (list.length) h += '<p class="note-head">' + esc(moveLabel(exp, true)) + '</p><p>' + list.map(fmtComment).join('</p><p>') + '</p>';
    if (w) h += '<p class="note-head">' + esc('K ťahu ' + w.label + ' autor píše:') + '</p><p>' + w.comments.map(fmtComment).join('</p><p>') + '</p>';
    noteBox(h);
    return true;
  }
  function showNoteText(head, list) {
    noteBox('<p class="note-head">' + esc(head) + '</p><p>' + list.map(fmtComment).join('</p><p>') + '</p>');
  }

  function setMsg(text, kind) {
    var el = $('trainMsg'), cls = 'train-msg' + (kind ? ' ' + kind : '');
    if (el.className !== cls) el.className = cls;          // rovnaký text sa neprepisuje – bez blikania
    if (el.textContent !== text) el.textContent = text;
  }

  /* ---------- priebeh vpravo ---------- */
  function renderProgress() {
    if (!T.active) return;
    if (T.mode === 'sprint') { renderSprintPanel(); return; }
    var st = T.stats, L = T.L;
    var pct = st.asked ? Math.round(100 * st.firstOk / st.asked) : 0;
    var rnd = T.mode === 'random' || T.mode === 'review' || T.mode === 'exam';
    var total = rnd ? T.queue.length : T.lines.length;
    var done = rnd ? T.qi + (T.waiting || T.busy ? 0 : 1) : T.li + (T.awaitNext === nextLine ? 1 : 0);
    var h = '<div class="tp-title">' + MODE_NAMES[T.mode] + (T.blind ? ' · naslepo' : '') + '</div>';
    if (T.mode !== 'learn') {
      h += '<div class="scores"><div><span>Body</span><b>' + st.points + '</b></div>' +
        '<div><span>Séria</span><b>' + st.streak + '</b></div>' +
        '<div><span>Úspešnosť</span><b>' + (st.asked ? pct + ' %' : '–') + '</b></div></div>';
    }
    h += '<div class="prog-label">' + (rnd ? 'Otázka ' + Math.min(T.qi + 1, total) + ' z ' + total
      : 'Línia ' + Math.min(T.li + 1, total) + ' z ' + total) + '</div>' +
      '<div class="prog"><div style="width:' + Math.round(100 * Math.max(0, done) / total) + '%"></div></div>';
    if (L) {
      h += '<div class="sect-ch">Kapitola ' + L.chapter.index + ' · ' + esc(dispText(L.chapter.name)) +
        (L.lineCount > 1 ? ' · línia ' + L.lineNo + '/' + L.lineCount : '') + '</div>';
      var played = [];
      for (var i = 0; i <= T.cur; i++) played.push(L.nodes[i]);
      h += '<div class="played">' + (played.length ? played.map(function (n, k) {
        return '<span class="pm' + (L.questions.indexOf(L.nodes.indexOf(n)) >= 0 ? ' own' : '') + '">' + moveLabel(n, k === 0) + '</span>';
      }).join(' ') : '<span class="hint">Základné postavenie</span>') + '</div>';
    }
    var recent = T.log.slice(-12).reverse();
    if (recent.length) {
      h += '<div class="sect">Odpovede</div><ul class="answers">' + recent.map(function (e) {
        var icon = e.kind === 'ok' ? '\u2713' : (e.kind === 'ok2' || e.kind === 'hint' ? '\u2248' : '\u2717');
        return '<li class="' + e.kind + '"><span class="ic">' + icon + '</span>' + esc(moveLabel(e.node, true)) +
          (e.wrong.length ? ' <span class="hint">(tvoj ťah: ' + esc(e.wrong.join(', ')) + ')</span>' : '') +
          (e.slow ? '<span class="slowb" title="Správne, ale za ' + slowText(e.ms) + '. Čas na ťah je ' + fastSecs() + ' s, preto úroveň pozície nestúpla.">' + slowText(e.ms) + '</span>' : '') +
          (e.lvl == null ? '' : '<span class="lvl" title="úroveň pozície po odpovedi">úr. ' + e.lvl + '</span>') + '<span class="pts">' + (e.pts ? '+' + e.pts : '0') + '</span></li>';
      }).join('') + '</ul>';
    }
    $('trainPanel').innerHTML = h;
  }

  /* ---------- koniec relácie ---------- */
  function finish() {
    if (T.mode === 'exam') { examFinish(); return; }
    var nL = T.lines ? T.lines.length : 0;
    /* naozaj prejdené línie (aj pri predčasnom ukončení): aktuálna línia sa ráta, keď je zodpovedaný jej posledný ťah –
       aj keď hráč na poslednom ťahu s poznámkou klikne Ukončiť namiesto Ďalej */
    var Lc = T.L, lastQ = Lc && Lc.questions.length ? Lc.questions[Lc.questions.length - 1] : -1;
    var curDone = T.awaitNext === nextLine || (!!Lc && T.qIdx === lastQ && !T.waiting);
    var doneL = T.li >= nL ? nL : Math.max(0, T.li + (curDone ? 1 : 0));
    stopSession();
    var st = T.stats, errs = T.log.filter(function (e) { return e.kind !== 'ok'; });
    var pct = st.asked ? Math.round(100 * st.firstOk / st.asked) : 0;
    var h = '<div class="tp-title">' + MODE_NAMES[T.mode] + (T.blind ? ' naslepo' : '') + ' – výsledok</div>';
    if (T.mode === 'learn') {
      var part = doneL < nL;
      h += '<p class="tp-info">Prešiel si ' + (part ? doneL + ' z ' + nL : nL) + ' ' + (part ? (nL === 1 ? 'línie' : 'línií') : plural(nL, 'líniu', 'línie', 'línií')) + '.' +
        (part ? ' Keď znova zvolíš Učenie, pokračuješ tam, kde si skončil.' : ' Teraz si to vyskúšaj bez šípok v režime Celý variant.') +
        (st.fresh ? ' Do opakovania pribudlo ' + st.fresh + ' ' + plural(st.fresh, 'nový ťah', 'nové ťahy', 'nových ťahov') + '.' : '') + '</p>';
      h += '<div class="tp-buttons"><button class="btn primary" id="fLine">Precvičiť bez šípok</button><button class="btn" id="fAgain">' + (part ? 'Pokračovať v učení' : 'Znova') +
        '</button><button class="btn" id="fView">' + backText() + '</button></div>';
    } else {
      h += '<div class="scores big"><div><span>Body</span><b>' + st.points + '</b></div>' +
        '<div><span>Úspešnosť</span><b>' + (st.asked ? pct + ' %' : '–') + '</b></div>' +
        '<div><span>Najdlhšia séria</span><b>' + st.best + '</b></div></div>';
      h += '<p class="tp-info">' + st.firstOk + ' z ' + st.asked + ' ťahov na prvý pokus' + (st.bonus ? ', z toho bonus ' + st.bonus + ' bodov' : '') + '.</p>';
      if (T.punish && T.mode === 'random') {
        var pun = T.log.filter(function (e) { return mistakeOf(e.node.parent); }), punOk = pun.filter(function (e) { return e.kind === 'ok'; }).length;
        if (pun.length) h += '<p class="tp-info" id="punRes">Chyby súpera potrestané na prvý pokus: <b>' + punOk + ' z ' + pun.length + '</b>.</p>';
      }
      h += ptsNote(T.mode, ptsBest(T.mode, st.points));
      if (T.blind) h += '<p class="tp-note">Tréning naslepo úrovne pozícií v Pokroku nemení.</p>';
      else h += '<p class="tp-note">Pokrok: ' + st.up + ' ' + plural(st.up, 'pozícia postúpila', 'pozície postúpili', 'pozícií postúpilo') + ' o úroveň, ' +
        st.down + ' ' + plural(st.down, 'klesla', 'klesli', 'kleslo') + (st.fresh ? ', nových ťahov: ' + st.fresh : '') + '. ' + esc(nextDueText()) + '</p>';
      if (!T.blind && st.slow) h += '<p class="tp-note">' + st.slow + ' ' + plural(st.slow, 'správna odpoveď trvala', 'správne odpovede trvali', 'správnych odpovedí trvalo') +
        ' dlhšie ako ' + fastSecs() + ' s (čas na ťah v nastavení), preto úroveň pozície nestúpla' + (st.slowToday ? ' – ' + st.slowToday + ' ' + plural(st.slowToday, 'pozícia zostala', 'pozície zostali', 'pozícií zostalo') +
        ' na úrovni 0 a ' + (st.slowToday === 1 ? 'je' : 'sú') + ' na rade ešte dnes (červené číslo pri Opakovaní)' : '') + '.</p>';
      var more = 0, rcm = null;                             // Opakovanie: čo ešte zostalo na rade (dlhá fronta, pozície na úrovni 0)
      if (T.mode === 'review') { rcm = reviewCounts(); if (T.dueOnly) rcm.newAvail = 0; more = rcm.due + rcm.newAvail; }
      if (more) h += '<p class="tp-note" id="moreNote">Na dnes ešte zostáva: ' + (rcm.due ? '<b>' + rcm.due + '</b> ' + plural(rcm.due, 'pozícia', 'pozície', 'pozícií') + ' na opakovanie' : '') + (rcm.due && rcm.newAvail ? ' a ' : '') + (rcm.newAvail ? newLinesText(rcm) : '') + '.</p>';
      if (errs.length) {
        h += '<div class="sect">Ťahy, ktoré nevyšli (' + errs.length + ') – klikni a uvidíš pozíciu</div><ul class="answers errs">' + errs.map(function (e, k) {
          return '<li class="' + e.kind + '" data-err="' + k + '"><span class="ic">' + (e.kind === 'bad' ? '\u2717' : '\u2248') + '</span>Kap. ' + e.chapter + ' · ' +
            esc(moveLabel(e.node, true)) + (e.wrong.length ? ' <span class="hint">(tvoj ťah: ' + esc(e.wrong.join(', ')) + ')</span>' : '') + '</li>';
        }).join('') + '</ul>';
      } else if (st.asked) {
        h += '<p class="tp-ok">Bez jedinej chyby!</p>';
      }
      h += '<div class="tp-buttons">' + (errs.length ? '<button class="btn primary" id="fErr">Precvičiť chyby</button>' : '') +
        (more ? '<button class="btn' + (errs.length ? '' : ' primary') + '" id="fMore">Pokračovať v opakovaní</button>' : '') +
        '<button class="btn' + (errs.length || more ? '' : ' primary') + '" id="fAgain">Nová relácia</button><button class="btn" id="fView">' + backText() + '</button></div>';
    }
    $('trainPanel').innerHTML = h;
    $('trainNote').hidden = true;                          // poznámka sa ukáže až po kliknutí na ťah v zozname chýb
    T.finishErrs = errs;
    mvCheckCleared();
    checkBadges({ perfect: T.mode !== 'learn' && st.asked >= 20 && st.firstOk === st.asked,
      blind: T.blind && st.asked >= 10 && st.firstOk === st.asked });
    refreshProgressViews();
    setMsg(T.mode === 'learn' ? 'Hotovo.' : 'Relácia skončila: ' + st.points + ' bodov, úspešnosť ' + pct + ' %.', 'ok');
    $('turnInfo').textContent = '';
    updateTrainButtons();
  }

  /* ---------- vstup na šachovnici (klik alebo ťahanie) ---------- */
  function canInput() {
    if (T.mode === 'view') return !!S.data && !S.choose && !!viewFen();      // v Prehliadke sa dá ťahať – skúšobný variant
    return (T.active && T.waiting && !T.busy) || (!!T.ana && !T.busy) || (!!T.lana && T.active);
  }

  function sqFromPoint(x, y) {
    var r = $('board').getBoundingClientRect();
    var fx = Math.floor((x - r.left) / (r.width / 8)), fy = Math.floor((y - r.top) / (r.height / 8));
    if (fx < 0 || fx > 7 || fy < 0 || fy > 7) return null;
    var o = orientation();
    return 'abcdefgh'[o === 'w' ? fx : 7 - fx] + (o === 'w' ? 8 - fy : fy + 1);
  }
  function sqEl(sq) { return $('board').querySelector('.sq[data-sq="' + sq + '"]'); }

  function markSel(sq) {
    var el = sqEl(sq);
    if (el) el.classList.add('sel');
    if (blindHidden()) return;                             // naslepo sa možné ťahy neukazujú
    var c = new Chess(boardFen());
    c.moves({ square: sq, verbose: true }).forEach(function (m) {
      var t = sqEl(m.to);
      if (t) t.classList.add(m.captured ? 'capdot' : 'dot');
    });
  }
  function clearSel() {
    Input.sel = null;
    Array.prototype.forEach.call($('board').querySelectorAll('.sel,.dot,.capdot'), function (e) {
      e.classList.remove('sel', 'dot', 'capdot');
    });
  }
  function flashBad(from, to, soft) {
    renderTrainBoard();
    [from, to].forEach(function (s) { var e = sqEl(s); if (e) e.classList.add(soft ? 'soft' : 'bad'); });
    setTimeout(function () {
      [from, to].forEach(function (s) { var e = sqEl(s); if (e) e.classList.remove('bad', 'soft'); });
    }, 650);
  }

  function animateMove(from, to) {
    var el = $('board').querySelector('.sq[data-sq="' + to + '"] .pc');
    if (!el) return;
    var o = orientation();
    function vis(sq) {
      var f = sq.charCodeAt(0) - 97, r = +sq[1];
      return { c: o === 'w' ? f : 7 - f, r: o === 'w' ? 8 - r : r - 1 };
    }
    var a = vis(from), b = vis(to), size = $('board').clientWidth / 8;
    el.style.transition = 'none';
    el.style.zIndex = 6;
    el.style.transform = 'translate(' + (a.c - b.c) * size + 'px,' + (a.r - b.r) * size + 'px)';
    el.getBoundingClientRect();
    el.style.transition = 'transform .22s ease';
    el.style.transform = '';
  }

  function bindBoardInput() {
    var wrap = $('boardWrap');
    wrap.addEventListener('pointerdown', function (e) {
      if (!canInput() || e.button > 0) return;
      var sq = sqFromPoint(e.clientX, e.clientY);
      if (!sq) return;
      if (blindHidden()) {
        if (Input.sel && Input.sel !== sq) { var f0 = Input.sel; clearSel(); onUserMove(f0, sq); return; }
        if (Input.sel === sq) { clearSel(); return; }
        clearSel();
        Input.sel = sq;
        markSel(sq);
        Input.drag = { from: sq, ghost: null, piece: null, blind: true, x: e.clientX, y: e.clientY, moved: false };
        try { wrap.setPointerCapture(e.pointerId); } catch (er) { /* nič */ }
        e.preventDefault();
        return;
      }
      var c = new Chess(boardFen()), p = c.get(sq);
      var own = p && p.color === c.turn();
      if (Input.sel && Input.sel !== sq && !own) {
        var from = Input.sel;
        clearSel();
        onUserMove(from, sq);
        return;
      }
      if (!own) { clearSel(); return; }
      clearSel();
      Input.sel = sq;
      markSel(sq);
      var pieceEl = sqEl(sq) && sqEl(sq).querySelector('.pc');
      if (!pieceEl) return;
      var size = $('board').clientWidth / 8;
      var ghost = document.createElement('div');
      ghost.className = pieceEl.className + ' ghost';
      ghost.style.width = size + 'px'; ghost.style.height = size + 'px';
      ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px';
      document.body.appendChild(ghost);
      pieceEl.classList.add('dragging');
      Input.drag = { from: sq, ghost: ghost, piece: pieceEl, x: e.clientX, y: e.clientY, moved: false };
      try { wrap.setPointerCapture(e.pointerId); } catch (er) { /* nič */ }
      e.preventDefault();
    });
    wrap.addEventListener('pointermove', function (e) {
      var d = Input.drag;
      if (!d) return;
      if (d.ghost) { d.ghost.style.left = e.clientX + 'px'; d.ghost.style.top = e.clientY + 'px'; }
      if (Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y) > 6) d.moved = true;
    });
    function endDrag(e) {
      var d = Input.drag;
      if (!d) return;
      Input.drag = null;
      if (d.blind) {                                          // naslepo: potiahnutie z poľa na pole, inak výber zostáva
        var tb = d.moved ? sqFromPoint(e.clientX, e.clientY) : null;
        if (tb && tb !== d.from) { clearSel(); onUserMove(d.from, tb); }
        return;
      }
      d.ghost.remove();
      d.piece.classList.remove('dragging');
      if (!d.moved) return;                                   // klik – výber zostáva
      var to = sqFromPoint(e.clientX, e.clientY);
      clearSel();
      if (to && to !== d.from) onUserMove(d.from, to);
      else if (T.mode === 'view') showPosition0(); else renderTrainBoard();
    }
    wrap.addEventListener('pointerup', endDrag);
    wrap.addEventListener('pointercancel', function () {
      var d = Input.drag;
      if (!d) return;
      Input.drag = null;
      if (d.ghost) { d.ghost.remove(); d.piece.classList.remove('dragging'); }
    });
  }

  function trainKey(e) {
    if (T.lana) {                                          // analýza počas učenia: ← ťah späť, Esc späť do učenia
      if (e.key === 'ArrowLeft') { e.preventDefault(); lanaBack(); }
      else if (e.key === 'Escape') { e.preventDefault(); lanaClose(); }
      return;
    }
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
      if (T.awaitNext) { e.preventDefault(); doNext(); }
    }
  }

  function bindTrain() {
    $('modeSeg').addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (b && b.dataset.m) setMode(b.dataset.m);
    });
    $('tHint').addEventListener('click', doHint);
    $('tNote').addEventListener('click', doNote);
    $('tPath').addEventListener('click', doPath);
    $('tPeek').addEventListener('click', doPeek);
    $('tNext').addEventListener('click', doNext);
    $('tAna').addEventListener('click', function () { this.blur(); if (T.lana) lanaClose(); else lanaOpen(); });   // blur: Enter v analýze nič nespustí
    $('tAnaBack').addEventListener('click', lanaBack);
    $('tStop').addEventListener('click', function () {
      if (!T.active) return;
      if (T.mode === 'spar') { sparFinish('stop'); return; }
      if (T.mode === 'sprint') { sprintEnd('stop'); return; }
      if (T.mode === 'learn' || confirm('Ukončiť reláciu a ukázať výsledok?')) finish();
    });
    $('trainPanel').addEventListener('click', function (e) {
      var t = e.target;
      if (t.id === 'tStart') { startSession(); return; }
      if (t.id === 'optRewind') { S.settings.rewind = t.checked; save(); return; }
      if (t.id === 'optShared') { S.settings.skipShared = t.checked; save(); renderSetup(); return; }
      if (t.id === 'optBlind') { S.settings.blind = t.checked; save(); renderSetup(); return; }
      if (t.id === 'optSkip') { S.settings.learnSkip = t.checked; save(); renderSetup(); return; }
      if (t.closest('#optOrder') && t.dataset.v) { S.settings.lineOrder = t.dataset.v; save(); renderSetup(); return; }
      if (t.closest('#optCount') && t.dataset.v) { S.settings.qCount = +t.dataset.v; save(); renderSetup(); return; }
      if (t.closest('#optPick') && t.dataset.v) { S.settings.pick = t.dataset.v; save(); renderSetup(); return; }
      if (t.closest('#optSeries') && t.dataset.v) { S.settings.series = +t.dataset.v; save(); renderSetup(); return; }
      if (t.closest('#optNew') && t.dataset.v) { S.settings.newLines = +t.dataset.v; save(); updateReviewBadge(); renderSetup(); return; }
      if (t.closest('#optMax') && t.dataset.v != null) { S.settings.reviewMax = +t.dataset.v; save(); renderSetup(); return; }
      if (t.id === 'fMore') { startSession(); return; }
      if (t.id === 'fAgain') { renderSetup(); return; }
      if (t.id === 'fView') { setMode('view'); return; }
      if (t.id === 'fLine') { var only = T.only; setMode('line'); if (only) { T.only = only; renderSetup(); } return; }
      if (t.id === 'tGoLearn') { var one = T.only; setMode('learn'); if (one) { T.only = one; renderSetup(); } return; }
      if (t.id === 'tOnlyOff') { T.only = null; renderSetup(); return; }
      if (t.id === 'fErr') {
        var q = T.finishErrs.map(function (x) { return { line: x.line, i: x.i, key: rKey(x.node.parent.fen) }; });
        T.mode = 'random'; syncModeSeg();
        startSession(shuffle(q));
        return;
      }
      var li = t.closest('[data-err]');
      if (li && T.finishErrs) {
        var x = T.finishErrs[+li.dataset.err];
        T.L = x.line;
        T.fen = x.node.parent.fen;
        T.last = x.node.parent.from ? [x.node.parent.from, x.node.parent.to] : null;
        drawBoard(T.fen, T.last, [{ c: 'V', f: x.node.from, t: x.node.to }], []);
        $('boardTitle').textContent = 'Kap. ' + x.chapter + ' · správny ťah ' + moveLabel(x.node, true);
        Array.prototype.forEach.call($('trainPanel').querySelectorAll('[data-err]'), function (el) { el.classList.toggle('cur', el === li); });
        if (phone()) $('boardWrap').scrollIntoView({ block: 'center' });
        showNote(x.node, true);
      }
    });
    document.addEventListener('visibilitychange', clockSync);   // program na pozadí: čas na ťah stojí
    bindBoardInput();
    bindProgress();
    bindSpar();
    bindEngineUI();
    bindMotiv();
    bindStars();
  }

  /* ===================================================================
     POKROK – krok 3: ukladanie, opakovanie v intervaloch, zobrazenie
     =================================================================== */
  var PSTORE = KEYS + 'pokrok.';
  var PG = { file: null, data: null, raw: null, checked: 0, warned: false };
  var PC = { sig: null, full: null, chKeys: null, sel: null, selSig: null };

  function emptyStore() { return { v: 1, recs: {}, meta: { day: '', newCount: 0 } }; }
  /* Pokrok sa číta z úložiska znova vždy, keď ho medzitým zapísal niekto iný (program otvorený v druhej karte
     s tým istým súborom) – inak by si karty navzájom prepisovali odpovede. Kontrola je najviac raz za 250 ms. */
  function pgLoad() {
    var same = PG.file === S.fileName && !!PG.data, now = Date.now(), raw;
    if (same && Math.abs(now - PG.checked) < 250) return PG.data;
    try { raw = localStorage.getItem(PSTORE + S.fileName); } catch (e) { raw = null; }
    PG.checked = now;
    if (same && raw === PG.raw) return PG.data;
    PG.file = S.fileName; PG.raw = raw;
    var d = null;
    try { d = JSON.parse(raw || 'null'); } catch (e2) { d = null; }
    PG.data = d && d.recs ? d : emptyStore();
    if (!PG.data.meta) PG.data.meta = { day: '', newCount: 0 };
    return PG.data;
  }
  function pgSave() {
    var raw = JSON.stringify(PG.data);
    if (WEB) syTouch();
    try { localStorage.setItem(PSTORE + PG.file, raw); PG.raw = raw; }
    catch (e) {
      if (!PG.warned) { PG.warned = true; alert('Pokrok sa nepodarilo uložiť v prehliadači. Použi Exportovať pokrok, aby si o neho neprišiel.'); }
    }
  }
  function pKey(fen) { return Repertoire.posKey(fen); }
  function endOfToday() { var d = new Date(); d.setHours(23, 59, 59, 999); return d.getTime(); }
  function todayStr() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  /* nové línie v Opakovaní: meta.nl = { d: deň, n: koľko ich hráč v ten deň začal, o: posledná pozícia začatej línie }
     Kým pozícia o nie je naučená, línia je nedokončená: pokračuje sa v nej a druhýkrát sa neráta. */
  function newToday() { var x = pgLoad().meta.nl; return x && x.d === dayKey() ? x.n : 0; }
  function newLineStart(last) {
    var m = pgLoad().meta;
    if (m.nl && m.nl.o === last) return;
    m.nl = { d: dayKey(), n: newToday() + 1, o: last };
  }
  function fastSecs() { return S.settings.fastSecs || 15; }              // čas na ťah z nastavenia
  function fastMs() { return fastSecs() * 1000; }
  function pgFresh() { PG.checked = 0; return pgLoad(); }    // pred zápisom vždy podľa aktuálneho stavu úložiska

  /* farba, za ktorú sa tento PGN trénuje – pamätá sa pri pokroku súboru */
  function fileColor() { var c = pgLoad().meta.color; return c === 'w' || c === 'b' ? c : null; }
  function rememberColor() {
    if (!S.data || !S.fileName) return;
    var m = pgFresh().meta;
    if (m.color !== S.settings.color) { m.color = S.settings.color; pgSave(); }
  }
  /* nesprávne ťahy v pozícii: rec.z = { zápis ťahu: koľkokrát }. Drží sa najviac Z_MAX rôznych ťahov; nový vytlačí najzriedkavejší. */
  var Z_MAX = 4;
  function addWrong(rec, sans) {
    var z = {}, had = rec.z || {};
    Object.keys(had).forEach(function (k) { z[k] = had[k]; });
    sans.forEach(function (s) {
      if (!z[s] && Object.keys(z).length >= Z_MAX) {
        var min = Object.keys(z).filter(function (k) { return sans.indexOf(k) < 0; }).sort(function (a, b) { return z[a] - z[b]; })[0];
        if (!min) return;
        delete z[min];
      }
      z[s] = (z[s] || 0) + 1;
    });
    rec.z = z;
  }
  function wrongText(rec) {                                  // „Jc6 3×, Se7“
    var z = rec.z || {};
    return Object.keys(z).sort(function (a, b) { return z[b] - z[a]; }).map(function (s) { return dispSan(s) + (z[s] > 1 ? ' ' + z[s] + '\u00D7' : ''); }).join(', ');
  }
  function pgApply(key, result, ms, wrong) {
    var recs = pgFresh().recs;
    var x = Progress.apply(recs[key], result, Date.now(), ms || 0, endOfToday(), fastMs());
    if (wrong && wrong.length) addWrong(x.rec, wrong);
    recs[key] = x.rec;
    pgSave();
    return x;
  }

  /* ---------- body: ukladajú sa po dňoch (pre súbor PGN) + najlepšia relácia v každom režime ---------- */
  var PTS_MODES = { review: 'Opakovanie', line: 'Celý variant', random: 'Náhodná pozícia', exam: 'Skúška' };
  function ptsStore(fresh) { var m = (fresh ? pgFresh() : pgLoad()).meta; if (!m.pts) m.pts = { d: {}, b: {} }; return m.pts; }
  function dayStr(dt) { return dt.getFullYear() + '-' + (dt.getMonth() + 1) + '-' + dt.getDate(); }
  function daysBack(n) { var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - n); return d; }
  function ptsAdd(n) {
    if (!n) return;
    var p = ptsStore(true), k = todayStr();
    p.d[k] = (p.d[k] || 0) + n;
    pgSave();
  }
  function ptsBest(mode, n) {
    if (!PTS_MODES[mode] || !n) return false;
    var p = ptsStore(true);
    if (n <= (p.b[mode] || 0)) return false;
    p.b[mode] = n; pgSave();
    return true;
  }
  function ptsSummary() {
    var p = ptsStore(), today = p.d[todayStr()] || 0, week = 0, total = 0;
    for (var i = 0; i < 7; i++) week += p.d[dayStr(daysBack(i))] || 0;
    Object.keys(p.d).forEach(function (k) { total += p.d[k] || 0; });
    return { today: today, week: week, total: total };
  }
  /* Body do rebríčka (len web): tá istá pozícia ich dá raz za deň, bez bonusu za sériu.
     meta.rb = { d: deň, k: { odtlačok pozície: body } } sú dnešné pozície, meta.body = súčty posledných dní; server si z nich berie súčet dňa. */
  function rbAdd(key, n) {
    if (OWN && n) return owPoints(key, n);
    if (!WEB || !n) return 0;
    var m = pgFresh().meta, t = dayKey(), h = Repertoire.hash(key).toString(36);
    if (!m.rb || m.rb.d !== t) m.rb = { d: t, k: {} };
    if (m.rb.k[h]) return 0;
    m.rb.k[h] = n;
    if (!m.body) m.body = {};
    m.body[t] = (m.body[t] || 0) + n;
    Object.keys(m.body).sort().slice(0, -31).forEach(function (k) { delete m.body[k]; });
    pgSave();
    return n;
  }
  function rbToday() { return OWN ? owToday() : (pgLoad().meta.body || {})[dayKey()] || 0; }
  function rbLink(text) { return '<a href="otvorenia.html?rebricek=1" data-go>' + text + '</a>'; }
  function ptsNote(mode, isBest) {
    var s = ptsSummary(), rb = T.stats.rank || 0;
    return (WEB || OWN ? '<p class="tp-note" id="rbNote">Do rebríčka: <b>+' + rb + '</b>' + (rb < T.stats.points - T.stats.bonus ? ' – pozície, ktoré ti dnes už body dali, sa druhýkrát nerátajú' : '') + '. ' + rbLink('Rebríček') + '</p>' : '') +
      '<p class="tp-note">Body sa ukladajú: dnes spolu <b>' + s.today + '</b>, celkovo <b>' + s.total + '</b> – pozri kartu Pokrok v Prehliadke.' +
      (isBest ? ' <b>Tvoja najlepšia relácia v režime ' + PTS_MODES[mode] + '!</b>' : '') + '</p>';
  }
  function ptsHtml() {
    var p = ptsStore(), s = ptsSummary();
    var h = '<div class="sect">Body</div>';
    h += '<div class="tp-facts"><div><b>' + s.today + '</b>dnes</div><div><b>' + s.week + '</b>posledných 7 dní</div><div><b>' + s.total + '</b>celkovo</div></div>';
    if (WEB || OWN) h += '<p class="hint">Do rebríčka dnes: <b>' + rbToday() + '</b>. Tá istá pozícia dá body do rebríčka raz za deň, bonus za sériu sa neráta. ' + rbLink('Rebríček') + '</p>';
    var days = [], max = 0;
    for (var i = 13; i >= 0; i--) {
      var dt = daysBack(i), v = p.d[dayStr(dt)] || 0;
      days.push({ dt: dt, v: v }); if (v > max) max = v;
    }
    if (max) {
      h += '<div class="ptsbar">' + days.map(function (x) {
        var lbl = x.dt.getDate() + '. ' + (x.dt.getMonth() + 1) + '.';
        return '<div title="' + lbl + ': ' + x.v + ' ' + plural(x.v, 'bod', 'body', 'bodov') + '"><em>' + (x.v || '') + '</em><i style="height:' +
          Math.round(100 * x.v / max) + '%"></i><span>' + x.dt.getDate() + '.</span></div>';
      }).join('') + '</div><p class="hint">Body za posledných 14 dní.</p>';
    } else {
      h += '<p class="hint">Zatiaľ žiadne body. Body získaš v režimoch Opakovanie, Celý variant, Náhodná pozícia a Skúška.</p>';
    }
    var best = Object.keys(PTS_MODES).filter(function (m) { return p.b[m]; });
    if (best.length) h += '<p class="hint">Najlepšia relácia: ' + best.map(function (m) { return PTS_MODES[m] + ' <b>' + p.b[m] + '</b>'; }).join(' · ') + '</p>';
    return h;
  }

  function progressDataChanged() { PC.sig = null; PC.selSig = null; PG.file = null; PG.data = null; PG.raw = null; PG.checked = 0; }

  /* plán zo všetkých kapitol (pre pokrok) a z vybraných (pre opakovanie) */
  function planSig(sel) {
    var o = sel ? trainOpts() : baseOpts();
    return [S.fileName, S.data ? S.data.chapters.length : 0, o.color, o.useMdl, o.mvFrom, o.mvTo, sel ? o.selected.join(',') : 'all'].join('|');
  }
  function fullPlan() {
    if (!S.data) return null;
    var sig = planSig(false);
    if (PC.sig !== sig) {
      PC.sig = sig;
      var o = baseOpts();
      o.selected = S.data.chapters.map(function (c) { return c.index; });
      PC.full = Repertoire.build(S.data, o);
      PC.chKeys = {};
      PC.full.lines.forEach(function (L) {
        var set = PC.chKeys[L.chapter.index] || (PC.chKeys[L.chapter.index] = {});
        L.questions.forEach(function (i) { set[pKey(L.nodes[i].parent.fen)] = 1; });
      });
    }
    return PC.full;
  }
  function selPlan() {
    if (!S.data) return null;
    var sig = planSig(true);
    if (PC.selSig !== sig) {
      PC.selSig = sig;
      var o = trainOpts(), all = S.data.chapters.every(function (c) { return isMapCh(c) || o.selected.indexOf(c.index) >= 0; });
      PC.sel = all ? fullPlan() : Repertoire.build(S.data, o);     // vybrané sú všetky kapitoly: plán je ten istý, netreba ho stavať dvakrát
    }
    return PC.sel;
  }
  function chapterKeys(i) { fullPlan(); return Object.keys((PC.chKeys && PC.chKeys[i]) || {}); }

  /* ---------- odznaky v zozname kapitol a v strome ---------- */
  function chapterBadge(c, lk) {
    if (!S.data) return '';
    var keys = chapterKeys(c.index);
    if (!keys.length) return '';
    if ((lk || lockedSet())[c.index]) return '<span class="lockb" title="Zamknutá – odomkne sa po skúške predošlej kapitoly">' + LOCK_SVG + '</span>';
    return starsHtml(chapterStars(c.index));
  }

  function collectTrieKeys(t) {
    var set = {};
    if (t.parent && t.color === S.settings.color) set[pKey(t.parent.fen)] = 1;
    t.children.forEach(function (c) {
      var s2 = collectTrieKeys(c);
      for (var k in s2) set[k] = 1;
    });
    t.pkeys = set;
    return set;
  }
  function treeBadge(t) {
    if (!t.pkeys) return '';
    var keys = Object.keys(t.pkeys);
    if (!keys.length) return '';
    var s = Progress.summarize(keys, pgLoad().recs, Date.now());
    return '<span class="pbadge ' + s.cls + '" title="Zvládnuté: ' + s.mastered + ' z ' + s.total + ' tvojich ťahov v tejto vetve">' +
      (s.seen ? s.pct + '\u00A0%' : 'nové') + '</span>';
  }

  /* ---------- prebraté pozície: Náhodná pozícia, Šprint a Sparing sa pýtajú len z nich ---------- */
  function isKnown(k) { return !!pgLoad().recs[k]; }
  /* línie v poradí: najprv celé prebraté (pozícia sa potom ukáže v línii, ktorú hráč pozná), potom ostatné */
  function knownLines(p) { return p.lines.filter(function (L) { return lineKeys(L).every(isKnown); }); }
  function linesKnownFirst(p) { var a = knownLines(p); return a.concat(p.lines.filter(function (L) { return a.indexOf(L) < 0; })); }
  function knownPool(p) {
    var seen = {}, out = [], ok = {};
    p.pool.forEach(function (q) { if (isKnown(q.key)) ok[q.key] = 1; });
    linesKnownFirst(p).forEach(function (L) {
      var ks = lineKeys(L);
      L.questions.forEach(function (i, j) { if (ok[ks[j]] && !seen[ks[j]]) { seen[ks[j]] = 1; out.push({ line: L, i: i, key: ks[j] }); } });
    });
    return out;
  }
  function knownFacts(n, all) {
    return '<div><b>' + n + '</b>' + plural(n, 'prebratá pozícia', 'prebraté pozície', 'prebratých pozícií') + ' z ' + all + '</div>';
  }
  function learnFirst(txt) {
    return '<p class="tp-note" id="learnFirst">' + txt + '</p><button class="btn primary big" id="tGoLearn">Prejsť do Učenia</button>';
  }

  /* ---------- nové línie pre Opakovanie ---------- */
  function lineKeys(L) { return L.qk || (L.qk = L.questions.map(function (i) { return pKey(L.nodes[i].parent.fen); })); }
  /* rozrobené kapitoly: hráč už pozná aspoň jednu pozíciu, ktorá je len v tejto kapitole (spoločný začiatok repertoára sa neráta) */
  function startedChapters(p, known) {
    if (!p.solo) {                                           // pozícia → jediná kapitola, v ktorej je; 0 = je vo viacerých
      p.solo = {};
      p.lines.forEach(function (L) {
        var c = L.chapter.index;
        lineKeys(L).forEach(function (k) { p.solo[k] = p.solo[k] === undefined || p.solo[k] === c ? c : 0; });
      });
    }
    var out = {};
    Object.keys(p.solo).forEach(function (k) { if (p.solo[k] && known[k]) out[p.solo[k]] = true; });
    return out;
  }
  /* línie, ktoré Opakovanie dnes ešte pridá: nedokončená, potom ďalšia z rozrobenej kapitoly, potom nová kapitola; základ má prednosť */
  function newLines(p) {
    var max = S.settings.newLines, out = [], known = {}, recs = pgLoad().recs, open = (pgLoad().meta.nl || {}).o;
    if (!p || !(max > 0)) return out;
    Object.keys(recs).forEach(function (k) { known[k] = 1; });
    var rest = p.lines.map(function (L, order) { return { L: L, order: order }; });
    function fresh(L) {
      var ks = lineKeys(L), a = [];
      L.questions.forEach(function (i, j) { if (!known[ks[j]] && !a.some(function (x) { return x.key === ks[j]; })) a.push({ line: L, i: i, key: ks[j], kind: 'learn' }); });
      return a;
    }
    function take(L, items, resume) {
      items.forEach(function (it) { it.last = items[items.length - 1].key; known[it.key] = 1; });
      out.push({ line: L, items: items, resume: resume });
    }
    if (open && !known[open]) {
      var best = null;
      rest.forEach(function (x) {
        if (lineKeys(x.L).indexOf(open) < 0) return;
        var a = fresh(x.L);
        if (a[a.length - 1].key === open && (!best || a.length < best.a.length)) best = { L: x.L, a: a };
      });
      if (best) take(best.L, best.a, true);
    }
    for (var left = Math.max(0, max - newToday()); left > 0; left--) {
      var st = startedChapters(p, known), pick = null, pr = 9;
      rest = rest.filter(function (x) { return lineKeys(x.L).some(function (k) { return !known[k]; }); });
      rest.forEach(function (x) {
        var c = x.L.chapter, r = (isBaseCh(c) ? 0 : 2) + (st[c.index] ? 0 : 1);
        if (r < pr) { pr = r; pick = x; }
      });
      if (!pick) break;
      take(pick.L, fresh(pick.L), false);
    }
    return out;
  }
  function newMoves(nl) { return nl.reduce(function (a, x) { return a + x.items.length; }, 0); }
  function newLinesText(rc) {                                // „1 nová línia (4 ťahy)“
    return rc.newAvail + ' ' + plural(rc.newAvail, 'nová línia', 'nové línie', 'nových línií') + ' (' + rc.newMoves + ' ' + plural(rc.newMoves, 'ťah', 'ťahy', 'ťahov') + ')';
  }

  /* ---------- počítadlo pri režime Opakovanie ---------- */
  function reviewCounts() {
    var p = selPlan();
    if (!p) return { due: 0, lines: [], newAvail: 0, newMoves: 0 };
    var recs = pgLoad().recs, eod = endOfToday(), due = 0;
    p.pool.forEach(function (q) { var r = recs[q.key]; if (r && r.d <= eod) due++; });
    var nl = newLines(p);
    return { due: due, lines: nl, newAvail: nl.length, newMoves: newMoves(nl) };
  }
  function updateReviewBadge() {
    /* červené číslo = pozície, ktoré sú dnes na rade na opakovanie; svetlé „+N“ = nové línie, ktoré Opakovanie dnes ešte pridá */
    var b = $('reviewBadge'), nb = $('newBadge');
    updateLibBadge();
    if (!S.data) { b.hidden = true; nb.hidden = true; return; }
    var c = reviewCounts();
    b.hidden = !c.due;
    b.textContent = c.due;
    b.title = 'Na opakovanie dnes: ' + c.due + ' ' + plural(c.due, 'pozícia', 'pozície', 'pozícií');
    nb.hidden = !c.newAvail;
    nb.textContent = '+' + c.newAvail;
    nb.title = 'Na dnes: ' + newLinesText(c) + '. Počet nových línií denne sa mení v režime Opakovanie.';
  }

  function nextDueText() {
    var p = selPlan();
    if (!p) return '';
    var recs = pgLoad().recs, eod = endOfToday(), best = null, cnt = 0;
    p.pool.forEach(function (q) {
      var r = recs[q.key];
      if (!r || r.d <= eod) return;
      var day = new Date(r.d); day.setHours(0, 0, 0, 0);
      var t = day.getTime();
      if (best === null || t < best) { best = t; cnt = 1; } else if (t === best) cnt++;
    });
    if (best === null) return '';
    var d = new Date(best), tom = new Date(); tom.setHours(0, 0, 0, 0); tom.setDate(tom.getDate() + 1);
    var when = d.getTime() === tom.getTime() ? 'zajtra' : d.getDate() + '. ' + (d.getMonth() + 1) + '.';
    return 'Najbližšie opakovanie: ' + when + ' (' + cnt + ' ' + plural(cnt, 'pozícia', 'pozície', 'pozícií') + ').';
  }

  /* ---------- zostavenie relácie Opakovanie ---------- */
  /* max = najviac toľko pozícií v jednej relácii (0 = všetky). Pri obmedzení idú najprv línie, ktoré čakajú najdlhšie;
     zvyšok zostane na rade a príde v ďalšej relácii. Nová línia sa nikdy neprereže: príde celá, alebo až nabudúce. */
  function newThatFit(nl, due, max) {
    var room = max > 0 ? max - due : Infinity;
    return nl.filter(function (x) { if (room <= 0) return false; room -= x.items.length; return true; });
  }
  function buildReviewQueue(max) {
    var p = selPlan(), recs = pgLoad().recs, eod = endOfToday();
    /* 1. pozície na rade po líniách, od najstaršej (cont = pokračuj z miesta, kde sme skončili) */
    var groups = [], byLine = {}, due = 0;
    p.pool.forEach(function (q) {
      var r = recs[q.key];
      if (!r || r.d > eod) return;
      due++;
      var li = p.lines.indexOf(q.line), g = byLine[li];
      if (!g) { g = byLine[li] = { items: [], minDue: Infinity, order: li }; groups.push(g); }
      g.items.push({ line: q.line, i: q.i, key: q.key, kind: 'test' });
      if (r.d < g.minDue) g.minDue = r.d;
    });
    groups.sort(function (a, b) { return a.minDue - b.minDue || a.order - b.order; });
    var room = max > 0 ? max : Infinity;
    groups = groups.filter(function (g) {
      if (room <= 0) return false;
      g.items.sort(function (a, b) { return a.i - b.i; });
      if (g.items.length > room) g.items = g.items.slice(0, room);
      room -= g.items.length;
      return true;
    });
    /* 2. nové línie (z karty Dnes len to, čo je na rade). Celý nový úsek sa po ukážke zahrá bez šípok, vždy až po ďalšej skupine;
       pred poslednú skupinu opakovania sa preto dá prvá nová línia, ak v tej skupine nie je jej vlastný začiatok. */
    var nl = T.dueOnly ? [] : newThatFit(newLines(p), due, max);
    var fr = nl.map(function (x) { return { items: x.items, fresh: true }; });
    if (fr.length && groups.length) {
      var own = lineKeys(nl[0].line), tail = groups[groups.length - 1];
      if (!tail.items.some(function (it) { return own.indexOf(it.key) >= 0; })) { groups.pop(); fr.splice(1, 0, tail); }
    }
    var out = [], pending = null;
    function pushRun(items) { items.forEach(function (it, k) { it.cont = k > 0; out.push(it); }); }
    groups.concat(fr).forEach(function (g) {
      pushRun(g.items);
      if (pending) { pushRun(pending); pending = null; }
      if (g.fresh) pending = g.items.map(function (it) { return { line: it.line, i: it.i, key: it.key, kind: 'test', fresh: true }; });
    });
    if (pending) pushRun(pending);
    return out;
  }

  /* ---------- záložka Pokrok ---------- */
  function levelsBar(s) {
    var parts = [
      { n: s.fresh, c: 'lv-new', t: 'nové' },
      { n: s.levels[0], c: 'lv-0', t: 'úroveň 0' },
      { n: s.levels[1] + s.levels[2], c: 'lv-12', t: 'úroveň 1–2' },
      { n: s.levels[3] + s.levels[4], c: 'lv-34', t: 'úroveň 3–4' },
      { n: s.levels[5], c: 'lv-5', t: 'úroveň 5' }
    ];
    var bar = parts.map(function (x) {
      return x.n ? '<div class="' + x.c + '" style="flex:' + x.n + '" title="' + x.t + ': ' + x.n + '"></div>' : '';
    }).join('');
    var leg = parts.map(function (x) { return '<span><i class="' + x.c + '"></i>' + x.t + ' ' + x.n + '</span>'; }).join('');
    return '<div class="lvbar">' + bar + '</div><div class="lvleg">' + leg + '</div>';
  }

  function renderProgressTab() {
    var el = $('progress');
    if (!S.data) { el.innerHTML = '<p class="welcome">Najprv načítaj PGN súbor.</p>'; return; }
    var plan = fullPlan(), recs = pgLoad().recs, now = Date.now();
    var keys = plan.pool.map(function (q) { return q.key; });
    var s = Progress.summarize(keys, recs, now);
    var rc = reviewCounts();
    var h = '<div class="pg-head"><div class="pg-big ' + s.cls + '">' + s.pct + '\u00A0%</div><div><b>zvládnuté otvorenie</b><br>' +
      '<span class="hint">' + s.mastered + ' z ' + s.total + ' tvojich ťahov je na úrovni 3 a vyššej. Hráš za ' +
      (S.settings.color === 'w' ? 'bieleho' : 'čierneho') + (trainOpts().useMdl ? ', ťahy od značky \u25C6' : '') + '.</span></div></div>';
    h += levelsBar(s);
    h += '<div class="pg-review"><div>Na opakovanie dnes: <b>' + rc.due + '</b>' +
      (rc.newAvail ? ' · ' + newLinesText(rc) : '') +
      ' <span class="hint">(vo vybraných kapitolách)</span></div>' +
      ((rc.due + rc.newAvail) ? '<button class="btn primary small" id="pgReview">Začať opakovanie</button>' : '<span class="hint">' + esc(nextDueText() || 'Dnes je hotovo.') + '</span>') + '</div>';

    h += ptsHtml();

    var stGot = 0, stAll = 0;
    chapters().forEach(function (c) { var x = chapterStars(c.index); if (x) { stGot += x.n; stAll += 3; } });
    h += '<div class="sect">Kapitoly <span class="sect-x">hviezdičky ' + stGot + ' z ' + stAll + '</span></div><table class="pg-ch">';
    chapters().forEach(function (c) {
      var ck = chapterKeys(c.index);
      if (!ck.length) return;
      var cs = Progress.summarize(ck, recs, now);
      h += '<tr data-ch="' + c.index + '"><td class="num">' + c.index + '</td><td class="nm">' + esc(dispText(c.name)) + '</td>' +
        '<td class="bar"><div class="pbar"><div class="' + cs.cls + '" style="width:' + cs.pct + '%"></div></div></td>' +
        '<td class="pp ' + cs.cls + '">' + (cs.seen ? cs.pct + '\u00A0%' : '–') + '</td><td class="hint">' + cs.mastered + '/' + cs.total + '</td>' +
        '<td class="st">' + starsHtml(chapterStars(c.index)) + '</td></tr>';
    });
    h += '</table>';

    var errs = keys.filter(function (k, idx) { return recs[k] && recs[k].e > 0 && keys.indexOf(k) === idx; })
      .sort(function (a, b) { return recs[b].e - recs[a].e || (recs[b].le || 0) - (recs[a].le || 0); }).slice(0, 5);
    h += '<div class="sect">Najčastejšie chyby</div>';
    if (errs.length) {
      var byKey = {};
      plan.pool.forEach(function (q) { byKey[q.key] = q; });
      h += '<ul class="answers">' + errs.map(function (k) {
        var q = byKey[k], n = q.line.nodes[q.i], r = recs[k];
        return '<li class="bad"><span class="ic">\u2717</span>Kap. ' + q.line.chapter.index + ' · ' + esc(moveLabel(n, true)) +
          ' <span class="hint">' + r.e + '\u00D7 chyba · úroveň ' + r.l + (r.z ? ' · hral si ' + esc(wrongText(r)) : '') + '</span></li>';
      }).join('') + '</ul><button class="btn small" id="pgErr">Trénuj tieto</button>';
      PC.topErr = errs.map(function (k) { var q = byKey[k]; return { line: q.line, i: q.i, key: k, kind: 'test' }; });
    } else {
      h += '<p class="hint">Zatiaľ žiadne chyby.</p>';
      PC.topErr = [];
    }

    h += badgesHtml();
    h += '<div class="sect">Uloženie</div><p class="hint">' + (WEB
      ? 'Pokrok v repertoári <b>' + esc(repName()) + '</b> sa ukladá na sachovytrening.eu. Pokračuješ v ňom na každom zariadení, na ktorom sa prihlásiš.</p>'
      : 'Pokrok sa ukladá v tomto prehliadači pre súbor <b>' + esc(repName()) + '</b>. Na prenos na iný počítač ho exportuj do súboru a tam ho importuj (záznamy sa zlúčia, novšie vyhrávajú).</p>') +
      '<div class="tp-buttons">' + (!WEB || WEB.admin ? '<button class="btn small" id="pgExport">Exportovať pokrok</button>' +
      '<button class="btn small" id="pgImport">Importovať pokrok</button>' : '') +
      '<button class="btn small danger" id="pgReset">Vymazať pokrok</button></div>' +
      '<p class="hint" style="margin-top:10px">Úrovne: správne na prvý pokus do ' + fastSecs() + ' s (čas na ťah v nastavení) = úroveň +1 (len keď je pozícia na rade). Chyba alebo nápoveda = pokles o dve úrovne; oprava v ten istý deň úroveň už nezvyšuje (len z 0 na 1). ' +
      'Opakovanie po úrovni 1, 2, 3, 4, 5: o 1, 3, 7, 21, 60 dní. Zvládnutá = úroveň 3 a vyššia.</p>';
    el.innerHTML = h;
  }

  function refreshProgressViews() {
    updateStreakChip();
    if (!S.data) return;
    renderChapterList();
    updateReviewBadge();
    if (T.mode === 'view') {
      if (S.tab === 'tree') renderTree();
      if (S.tab === 'check') renderCheck();
      if (S.tab === 'progress') renderProgressTab();
      if (S.tab === 'today') renderToday();
    }
  }

  /* ---------- export / import ---------- */
  function safeName(s) { return s.replace(/[^0-9A-Za-z\u00C0-\u024F ._-]/g, '_'); }
  function exportProgress() {
    var d = pgLoad(), now = new Date();
    var mv = mvLoad();
    var obj = { app: 'trening-otvorenia', v: 1, file: S.fileName, exported: now.toISOString(), recs: d.recs, meta: d.meta,
      motiv: { days: mv.days, badges: mv.badges } };
    var blob = new Blob([JSON.stringify(obj)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    var ds = now.getFullYear() + '-' + ('0' + (now.getMonth() + 1)).slice(-2) + '-' + ('0' + now.getDate()).slice(-2);
    a.download = 'pokrok_' + safeName(S.fileName.replace(/\.[^.]+$/, '')) + '_' + ds + '.json';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  function importProgress(file) {
    var fr = new FileReader();
    fr.onload = function () {
      var obj;
      try { obj = JSON.parse(fr.result); } catch (e) { obj = null; }
      if (!obj || obj.app !== 'trening-otvorenia' || !obj.recs) { alert('Tento súbor nie je export pokroku z Tréningu otvorenia.'); return; }
      if (obj.file && obj.file !== S.fileName &&
        !confirm('Pokrok je zo súboru \u201E' + obj.file + '\u201C, ale načítaný je \u201E' + repName() + '\u201C. Použiť ho aj tak?')) return;
      var recs = pgFresh().recs, n = 0;
      Object.keys(obj.recs).forEach(function (k) {
        var r = obj.recs[k], cur = recs[k];
        if (!cur || (r.s || 0) > (cur.s || 0)) { recs[k] = r; n++; }
      });
      var meta = pgLoad().meta, isp = obj.meta && obj.meta.sprint, iex = obj.meta && obj.meta.exam;
      if (iex) {
        var ex = meta.exam || (meta.exam = {});
        var inc = Object.keys(iex).map(function (k) { var c = chapters()[k - 1]; return { i: +k, s: iex[k].s || (c ? chapterSketch(c) : ''), e: iex[k] }; })
          .filter(function (x) { return x.s; });
        examTargets(inc).forEach(function (k, j) {           // ku kapitole s tým istým obsahom, aj keď má iné číslo
          if (!k) return;
          var a = inc[j].e, b = ex[k];
          ex[k] = { p: (b && b.p) || a.p || null, n: Math.max(a.n || 0, (b && b.n) || 0), s: chapterSketch(chapters()[k - 1]) };
        });
      }
      var ipt = obj.meta && obj.meta.pts;
      if (ipt) {
        var pt = ptsStore();
        Object.keys(ipt.d || {}).forEach(function (k) { if ((ipt.d[k] || 0) > (pt.d[k] || 0)) pt.d[k] = ipt.d[k]; });
        Object.keys(ipt.b || {}).forEach(function (k) { if ((ipt.b[k] || 0) > (pt.b[k] || 0)) pt.b[k] = ipt.b[k]; });
      }
      if (isp) {
        var sp = meta.sprint || (meta.sprint = {});
        ['s60', 's120'].forEach(function (k) { if ((isp[k] || 0) > (sp[k] || 0)) sp[k] = isp[k]; });
      }
      pgSave();
      if (obj.motiv) {
        var mv = mvLoad();
        Object.keys(obj.motiv.days || {}).forEach(function (k) {
          var a = obj.motiv.days[k], b = mv.days[k];
          mv.days[k] = b ? { a: Math.max(a.a || 0, b.a || 0), c: !!(a.c || b.c) } : a;
        });
        Object.keys(obj.motiv.badges || {}).forEach(function (k) { if (!mv.badges[k]) mv.badges[k] = obj.motiv.badges[k]; });
        mvSave();
      }
      refreshProgressViews();
      alert('Import hotový: prevzatých ' + n + ' záznamov (z ' + Object.keys(obj.recs).length + ').');
      checkBadges();
    };
    fr.readAsText(file);
  }

  function bindProgress() {
    $('progress').addEventListener('click', function (e) {
      var t = e.target;
      if (t.id === 'pgExport') { exportProgress(); return; }
      if (t.id === 'pgImport') { $('importInput').click(); return; }
      if (t.id === 'pgReset') {
        if (confirm('Naozaj vymazať celý pokrok pre ' + (WEB ? 'repertoár' : 'súbor') + ' \u201E' + repName() + '\u201C' + (WEB ? ' na všetkých zariadeniach' : '') + '? Nedá sa to vrátiť.')) {
          var wasMeta = pgFresh().meta;
          PG.data = emptyStore(); PG.file = S.fileName;
          PG.data.meta.color = S.settings.color;           // farba súboru zostáva aj po vymazaní pokroku
          if (WEB) { PG.data.meta.vymaz = Date.now(); ['vyber', 'rb', 'body'].forEach(function (k) { if (wasMeta[k]) PG.data.meta[k] = wasMeta[k]; }); }   // podľa času vymazania zahodí starý pokrok aj server a iné zariadenia
          pgSave(); PG.checked = Date.now(); refreshProgressViews();
        }
        return;
      }
      if (t.id === 'pgReview') { setMode('review'); startSession(); return; }
      if (t.id === 'pgErr' && PC.topErr && PC.topErr.length) {
        setMode('random');
        startSession(PC.topErr.slice());
        return;
      }
      var tr = t.closest('tr[data-ch]');
      if (tr) openChapter(+tr.dataset.ch);
    });
    $('importInput').addEventListener('change', function (e) {
      if (e.target.files && e.target.files[0]) importProgress(e.target.files[0]);
      e.target.value = '';
    });
  }

  /* ===================================================================
     MOTOR V TRÉNINGU + SPARING – krok 4
     =================================================================== */
  var ELO_LEVELS = [1400, 1700, 2000, 2300, 0];      // 0 = plná sila
  T.spToken = 0; T.sp = null; T.ana = null; T.judgeToken = 0;

  function fmtEval(cp) {
    if (cp === null || cp === undefined) return '\u2026';
    if (Math.abs(cp) >= 9000) {
      var m = Math.max(0, Math.round((10000 - Math.abs(cp)) / 10));
      return m === 0 ? 'mat' : (cp > 0 ? '#' : '\u2212#') + m;
    }
    if (Math.abs(cp) < 5) return '0,0';
    var v = (Math.abs(cp) / 100).toFixed(1).replace('.', ',');
    return cp > 0 ? '+' + v : '\u2212' + v;
  }
  function fmtNum(cp) { return (Math.abs(cp) / 100).toFixed(1).replace('.', ','); }
  function playerPov(cpW) { return cpW === null || cpW === undefined ? null : (S.settings.color === 'w' ? cpW : -cpW); }
  /* na porovnávanie pozícií: mat a veľké výhody orežeme na ±10 pešiakov */
  function clampCp(v) { return v === null || v === undefined ? v : Math.max(-1000, Math.min(1000, v)); }

  /* ---------- stav motora v nastavení ---------- */
  function bindEngineUI() {
    $('engJudge').checked = !!S.settings.engineJudge;
    $('engJudge').addEventListener('change', function (e) { S.settings.engineJudge = e.target.checked; save(); });
    $('engStatus').addEventListener('click', function (e) { if (e.target.id === 'engRetry') Engine.init(); });
    Engine.onState(function (st, msg) {
      var el = $('engStatus');
      el.className = 'hint eng-' + st;
      el.innerHTML = st === 'ready' ? 'Motor je pripravený (Stockfish 19).'
        : st === 'loading' ? 'Motor sa načítava\u2026'
        : st === 'failed' ? 'Motor nie je dostupný (' + esc(msg) + '). Ťahy mimo PGN sa počítajú ako chyba. <button class="btn small" id="engRetry">Skúsiť znova</button>'
        : 'Motor sa spustí pri prvom použití.';
      if (T.mode === 'spar' && !T.active && !T.ana) renderSetup();
    });
  }
  function engineOn() { return !!S.settings.engineJudge && Engine.state() !== 'failed'; }

  /* ťah mimo PGN: porovnanie s ťahom z prípravy (z pohľadu strany na ťahu) */
  function engineJudge(fen, pgnUci, playedUci) {
    return Promise.all([
      Engine.go(fen, { depth: 16, movetime: 1500, searchmoves: [pgnUci] }),
      Engine.go(fen, { depth: 16, movetime: 1500, searchmoves: [playedUci] })
    ]).then(function (r) {
      if (!r[0] || !r[1] || !r[0].main || !r[1].main) return null;
      return { loss: r[0].main.cp - r[1].main.cp };
    });
  }

  /* ---------- úvodná obrazovka sparingu ---------- */
  function renderSparSetup(h) {
    var st = S.settings, p = T.plan, eng = Engine.state(), rnd = st.sparStart === 'rnd', kl = knownLines(p).length, kn = knownPool(p).length, none = !(rnd ? kn : kl);
    h += '<div class="tp-facts">' + (rnd ? knownFacts(kn, p.pool.length) : '<div><b>' + kl + '</b>' + plural(kl, 'prebratá línia', 'prebraté línie', 'prebratých línií') + ' z ' + p.lines.length + '</div>') +
      '<div><b>' + (st.sparElo || 'plná') + '</b>sila motora</div>' +
      '<div><b>' + st.sparLen + '</b>tvojich ťahov</div></div>';
    h += '<div class="row"><label class="lbl">Štart</label><div class="seg" id="optSpStart">' +
      '<button data-v="end" class="' + (st.sparStart !== 'rnd' ? 'on' : '') + '">Koniec prípravy</button>' +
      '<button data-v="rnd" class="' + (st.sparStart === 'rnd' ? 'on' : '') + '">Náhodná pozícia</button></div></div>';
    h += '<div class="row"><label class="lbl">Dĺžka</label><div class="seg" id="optSpLen">' + [10, 15, 20].map(function (n) {
      return '<button data-v="' + n + '" class="' + (st.sparLen === n ? 'on' : '') + '">' + n + '</button>';
    }).join('') + '</div> <span class="hint">tvojich ťahov</span></div>';
    h += '<div class="row"><label class="lbl">Sila motora</label><div class="seg" id="optSpElo">' + ELO_LEVELS.map(function (n) {
      return '<button data-v="' + n + '" class="' + (st.sparElo === n ? 'on' : '') + '">' + (n || 'Plná') + '</button>';
    }).join('') + '</div></div>';
    h += '<label class="check"><input type="checkbox" id="optSpSurp"' + (st.sparSurprise ? ' checked' : '') +
      (st.sparStart !== 'rnd' ? ' disabled' : '') + '> <span>Súper môže opustiť prípravu <span class="hint">(len pri štarte z náhodnej pozície – raz za partiu zahrá iný dobrý ťah ako v PGN)</span></span></label>';
    if (eng === 'failed') h += '<p class="tp-warn">Motor sa v tomto prehliadači nepodarilo spustiť, sparing nie je možný.</p>';
    else if (!p.lines.length) h += '<p class="tp-warn">Vo vybranom rozsahu nie je žiadna línia. Skontroluj farbu, kapitoly a rozsah ťahov vľavo.</p>';
    else if (none) h += learnFirst('Vo vybraných kapitolách ešte nemáš prebratú ' + (rnd ? 'žiadnu pozíciu' : 'žiadnu celú líniu') + '. Najprv sa ju nauč, potom si ju zahráš proti motoru.');
    else h += '<button class="btn primary big" id="tStart"' + (eng !== 'ready' ? ' disabled' : '') + '>' + (eng === 'ready' ? 'Začať' : 'Motor sa načítava\u2026') + '</button>';
    h += '<p class="tp-note" style="margin-top:14px">Úspech: na konci nestratíš viac ako 1,0 pešiaka oproti východiskovej pozícii. ' +
      'Obe pozície hodnotí motor v plnej sile. Po partii si ju môžeš prejsť ťah po ťahu a skúšať iné ťahy – na výsledok to nemá vplyv.</p>';
    $('trainPanel').innerHTML = h;
    setMsg(none ? 'Najprv sa nauč aspoň jednu líniu.' : 'Program vyberie náhodn' + (rnd ? 'ú pozíciu' : 'ú líniu') + ' z tých, ktoré si už prebral. Klikni na Začať.', 'info');
    $('trainNote').hidden = true;
    drawBoard(PGNParser.DEFAULT_FEN, null, [], []);
    $('boardTitle').textContent = MODE_NAMES.spar;
    $('turnInfo').hidden = true;
    updateTrainButtons();
  }

  /* ---------- partia ---------- */
  function sparStart(same) {
    var p = T.plan, st = S.settings, prev = T.sp;
    if (!p || !p.lines.length) return;
    var kp = knownPool(p), kl = knownLines(p);
    if (!(same && prev) && !(st.sparStart === 'rnd' ? kp : kl).length) return;
    Engine.stopAll();
    T.ana = null;
    anaSetPosition(null, false);
    T.active = true; T.awaitNext = null;
    document.body.classList.add('session');
    T.expected = null; T.item = null; T.learnQ = false; T.revealed = false; T.hint = false;
    var line, startIdx, bookIdx;
    if (same && prev) { line = prev.line; startIdx = prev.startIdx; bookIdx = prev.bookIdx0; }
    else if (st.sparStart === 'rnd') {
      var q = kp[Math.floor(Math.random() * kp.length)];
      line = q.line; startIdx = q.i - 1; bookIdx = q.i;
    } else {
      line = kl[Math.floor(Math.random() * kl.length)];
      var last = line.nodes.length - 1;
      if (st.mvTo && validRange()) while (last > 0 && line.nodes[last].moveNumber > st.mvTo) last--;
      startIdx = last; bookIdx = -1;
    }
    var n0 = nodeAt(line, startIdx);
    var sp = T.sp = {
      line: line, startIdx: startIdx, bookIdx0: bookIdx, bookIdx: bookIdx, inBook: bookIdx >= 0 && bookIdx < line.nodes.length,
      chess: new Chess(n0.fen), fen0: n0.fen, hist: [], pMoves: 0, target: st.sparLen, elo: st.sparElo,
      surprise: !!st.sparSurprise && bookIdx >= 0, surpriseUsed: false, startEval: null, endEval: null, evals: [],
      token: ++T.spToken, lastBook: n0.parent ? n0 : null, done: false, pendingMsg: null
    };
    T.L = line; T.cur = startIdx; T.qIdx = startIdx + 1;
    T.fen = n0.fen; T.last = n0.from ? [n0.from, n0.to] : null;
    T.waiting = false; T.busy = true;
    T.noteOpen = false;
    $('trainNote').hidden = true;
    renderTrainBoard();
    renderSparPanel();
    setMsg('Motor hodnotí východiskovú pozíciu\u2026', 'info');
    updateTrainButtons();
    Engine.go(n0.fen, { depth: 16, movetime: 2000 }).then(function (r) {
      if (sp !== T.sp || !T.active) return;
      sp.startEval = r && r.main ? Engine.whitePov(r.main.cp, n0.fen) : null;
      sp.evals[0] = sp.startEval;
      T.busy = false;
      renderSparPanel();
      var intro = sp.inBook ? 'Hráš z prípravy – motor ťahá podľa PGN, kým sa dá.' : 'Koniec prípravy – teraz si sám.';
      if (sp.chess.turn() === S.settings.color) {
        T.waiting = true;
        setMsg(intro + ' Si na ťahu.', 'ask');
        renderTrainBoard(); updateTrainButtons();
      } else {
        setMsg(intro, 'info');
        sparEngineMove();
      }
    });
  }

  function sparEngineMove() {
    var sp = T.sp, tok = sp.token;
    T.waiting = false; T.busy = true;
    updateTrainButtons(); renderTrainBoard();
    var fen = sp.chess.fen();
    if (sp.inBook) {
      var nd = sp.line.nodes[sp.bookIdx];
      if (nd && nd.color !== S.settings.color) {
        if (sp.surprise && !sp.surpriseUsed && Math.random() < 0.35) {
          sp.surpriseUsed = true;
          Engine.go(fen, { multipv: 4, depth: 14, movetime: 1500 }).then(function (r) {
            if (!T.sp || tok !== T.sp.token || !T.active || T.sp.done) return;
            var alt = pickSurprise(r, nd.uci);
            if (alt) {
              sp.inBook = false;
              sparPlay(alt, 'e', 'Súper opustil tvoju prípravu (v PGN je ' + moveLabel(nd, true) + '). Teraz si sám.');
            } else sparPlayBook(nd);
          });
          return;
        }
        later(function () { if (T.sp && tok === T.sp.token && T.active && !T.sp.done) sparPlayBook(nd); }, 550);
        return;
      }
      sp.inBook = false;
      sp.pendingMsg = (sp.pendingMsg ? sp.pendingMsg + ' ' : '') + 'Koniec prípravy – teraz si sám.';
    }
    Engine.go(fen, sp.elo ? { elo: sp.elo, movetime: 900 } : { movetime: 900 }).then(function (r) {
      if (!T.sp || tok !== T.sp.token || !T.active || T.sp.done) return;
      if (!r || !r.best) { sparFinish('engine'); return; }
      sparPlay(r.best, 'e', null);
    });
  }

  function pickSurprise(r, bookUci) {
    if (!r || !r.lines) return null;
    var ls = Object.keys(r.lines).map(function (k) { return r.lines[k]; });
    var book = ls.filter(function (l) { return l.pv[0] === bookUci; })[0];
    var ref = book ? book.cp : (r.lines[1] ? r.lines[1].cp : 0);
    var c = ls.filter(function (l) { return l.pv.length && l.pv[0] !== bookUci && l.cp >= ref - 30; })
      .sort(function (a, b) { return b.cp - a.cp; });
    return c.length ? c[0].pv[0] : null;
  }

  function sparPlayBook(nd) {
    T.sp.bookIdx++;
    T.sp.lastBook = nd;
    sparPlay(nd.uci, 'e', null, true);
  }

  function sparPlay(uci, by, msg, book) {
    var sp = T.sp, c = sp.chess;
    var mn = +c.fen().split(' ')[5];
    var mv = c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || undefined });
    if (!mv) { sparFinish('engine'); return; }
    sp.hist.push({ uci: uci, san: mv.san, color: mv.color, moveNumber: mn, fen: c.fen(), from: mv.from, to: mv.to, by: by, book: !!book });
    T.fen = c.fen(); T.last = [mv.from, mv.to];
    renderTrainBoard([mv.from, mv.to]);
    renderSparPanel();
    if (c.game_over()) { sparFinish('over'); return; }
    if (by === 'p') {
      if (sp.pMoves >= sp.target) { sparFinish('len'); return; }
      sparEngineMove();
      return;
    }
    T.busy = false; T.waiting = true;
    var m = [sp.pendingMsg, msg].filter(Boolean).join(' ');
    sp.pendingMsg = null;
    setMsg((m ? m + ' ' : '') + (sp.inBook ? 'Tvoj ťah (stále v príprave).' : 'Tvoj ťah.'), m ? 'warn' : 'ask');
    renderTrainBoard();
    updateTrainButtons();
  }

  function sparUserMove(from, to, promoP) {
    if (T.ana) { anaUserMove(from, to, promoP); return; }
    if (!T.active || !T.waiting || T.busy) return;
    var sp = T.sp, c = sp.chess;
    var piece = c.get(from);
    var promo = piece && piece.type === 'p' && (to[1] === '8' || to[1] === '1') ? (promoP || 'q') : undefined;
    var test = new Chess(c.fen());
    var mv = test.move(promo ? { from: from, to: to, promotion: promo } : { from: from, to: to });
    if (!mv) { renderTrainBoard(); return; }
    var uci = from + to + (mv.promotion || '');
    var book = false;
    if (sp.inBook) {
      var nd = sp.line.nodes[sp.bookIdx];
      if (nd && nd.uci === uci) { sp.bookIdx++; sp.lastBook = nd; book = true; }
      else {
        sp.inBook = false;
        sp.pendingMsg = 'Opustil si prípravu' + (nd ? ' (v PGN je ' + moveLabel(nd, true) + ')' : '') + '. Ďalej hráš sám.';
      }
    }
    sp.pMoves++;
    T.waiting = false; T.busy = true;
    sparPlay(uci, 'p', null, book);
  }

  function sparFinish(reason) {
    var sp = T.sp;
    if (!sp || sp.done) return;
    sp.done = true; sp.reason = reason;
    Engine.stopAll();
    clearTimeout(T.timer);
    T.waiting = false; T.busy = true;
    updateTrainButtons();
    var c = sp.chess, fen = c.fen();
    function finalize(endW) {
      if (sp !== T.sp) return;
      sp.endEval = endW;
      sp.evals[sp.hist.length] = endW;
      T.busy = false; T.active = false;
      document.body.classList.remove('session');
      T.ana = { idx: sp.hist.length, vars: [], varChess: null, tok: 0 };
      T.awaitNext = function () { sparStart(false); };
      sparSummary();
      anaShow();
      analyseGame();
    }
    if (c.in_checkmate()) { finalize(c.turn() === 'w' ? -10000 : 10000); return; }
    if (c.in_draw() || c.in_stalemate() || c.in_threefold_repetition()) { finalize(0); return; }
    setMsg('Motor hodnotí záverečnú pozíciu\u2026', 'info');
    Engine.go(fen, { depth: 16, movetime: 2000 }).then(function (r) {
      finalize(r && r.main ? Engine.whitePov(r.main.cp, fen) : null);
    });
  }

  /* hodnotenie každej pozície partie na pozadí (na rozbor) */
  function analyseGame() {
    var sp = T.sp, tok = sp.token;
    var fens = [sp.fen0].concat(sp.hist.map(function (h) { return h.fen; }));
    (function next(k) {
      if (T.sp !== sp || tok !== sp.token || !T.ana || T.mode !== 'spar') return;
      while (k < fens.length && sp.evals[k] !== undefined && sp.evals[k] !== null) k++;
      if (k >= fens.length) { sp.analysed = true; sparSummary(); return; }
      var ch = new Chess(fens[k]);
      if (ch.in_checkmate()) { sp.evals[k] = ch.turn() === 'w' ? -10000 : 10000; next(k + 1); return; }
      if (ch.in_stalemate() || ch.in_draw()) { sp.evals[k] = 0; next(k + 1); return; }
      Engine.go(fens[k], { depth: 13, movetime: 1200 }).then(function (r) {
        if (T.sp !== sp || !T.ana || T.mode !== 'spar') return;
        sp.evals[k] = r && r.main ? Engine.whitePov(r.main.cp, fens[k]) : null;
        if (sp.evals[k] === null) sp.evals[k] = 0;
        sparSummary();
        next(k + 1);
      });
    })(0);
  }

  /* ---------- panel vpravo ---------- */
  function startLine(sp) {
    var out = [];
    for (var i = 0; i <= sp.startIdx; i++) out.push(sp.line.nodes[i]);
    return out;
  }
  function renderSparPanel() {
    var sp = T.sp, st = S.settings;
    var h = '<div class="tp-title">Sparing</div>';
    h += '<p class="tp-note">Sila motora: <b>' + (sp.elo || 'plná') + '</b> · ' + (sp.bookIdx0 >= 0 ? 'štart z náhodnej pozície' : 'štart na konci prípravy') + '</p>';
    h += '<div class="scores"><div><span>Ťah</span><b>' + sp.pMoves + '/' + sp.target + '</b></div>' +
      '<div><span>Na začiatku</span><b>' + fmtEval(sp.startEval) + '</b></div>' +
      '<div><span>Príprava</span><b class="small">' + (sp.inBook ? 'ešte v nej' : 'skončila') + '</b></div></div>';
    h += '<div class="prog"><div style="width:' + Math.round(100 * sp.pMoves / sp.target) + '%"></div></div>';
    h += '<div class="sect-ch">Kapitola ' + sp.line.chapter.index + ' · ' + esc(dispText(sp.line.chapter.name)) + '</div>';
    h += '<div class="played">' + gameHtml(sp, false) + '</div>';
    $('trainPanel').innerHTML = h;
  }
  function gameHtml(sp, withEvals) {
    var pre = startLine(sp).map(function (n, k) { return '<span class="pm">' + moveLabel(n, k === 0) + '</span>'; }).join(' ');
    var drops = withEvals ? moveDrops(sp) : {};
    var g = sp.hist.map(function (m, k) {
      var lbl = moveLabel(m, k === 0 || (m.color === 'b' && k === 0));
      var cls = 'gm' + (m.by === 'p' ? ' own' : '') + (T.ana && T.ana.idx === k + 1 && !T.ana.vars.length ? ' cur' : '');
      var mark = drops[k] >= 100 ? '?' : (drops[k] >= 50 ? '?!' : '');
      var ev = withEvals && sp.evals[k + 1] !== undefined ? '<span class="ev">' + fmtEval(sp.evals[k + 1]) + '</span>' : '';
      return '<span class="' + cls + '" data-k="' + (k + 1) + '">' + lbl + (mark ? '<span class="nag">' + mark + '</span>' : '') + '</span>' + ev;
    }).join(' ');
    return (pre ? '<span class="pre-moves">' + pre + '</span> ' : '') + (g || '<span class="hint">Partia sa ešte nezačala.</span>');
  }
  function moveDrops(sp) {
    var d = {};
    sp.hist.forEach(function (m, k) {
      if (m.by !== 'p') return;
      var a = clampCp(playerPov(sp.evals[k])), b = clampCp(playerPov(sp.evals[k + 1]));
      if (a === null || b === null || a === undefined || b === undefined) return;
      d[k] = a - b;
    });
    return d;
  }

  function sparSummary() {
    var sp = T.sp;
    var a = clampCp(playerPov(sp.startEval)), b = clampCp(playerPov(sp.endEval));
    var h = '<div class="tp-title">Sparing – výsledok</div>';
    var ok = null, txt = '';
    if (sp.chess.in_checkmate()) {
      ok = sp.chess.turn() !== S.settings.color;
      txt = ok ? 'Dal si mat!' : 'Dostal si mat.';
    } else if (a === null || b === null) {
      txt = 'Hodnotenie motora nie je k dispozícii.';
    } else {
      var ch = b - a;
      ok = ch >= -100;
      txt = ch > -5 ? (ch < 5 ? 'Pozíciu si udržal.' : 'Pozíciu si zlepšil o ' + fmtNum(ch) + '.') :
        'Stratil si ' + fmtNum(-ch) + (ok ? ' – menej ako 1,0, to je úspech.' : ' – viac ako 1,0.');
    }
    var why = { len: '', over: sp.chess.in_draw() || sp.chess.in_stalemate() ? ' Partia skončila remízou.' : '', stop: ' Partiu si ukončil skôr.', engine: ' Motor nedokázal pokračovať.' }[sp.reason] || '';
    h += '<div class="spar-res ' + (ok === null ? '' : (ok ? 'ok' : 'bad')) + '">' + (ok === null ? '' : (ok ? '\u2713 Úspech' : '\u2717 Neúspech')) + '</div>';
    h += '<div class="scores"><div><span>Na začiatku</span><b>' + fmtEval(sp.startEval) + '</b></div>' +
      '<div><span>Na konci</span><b>' + fmtEval(sp.endEval) + '</b></div>' +
      '<div><span>Zmena pre teba</span><b>' + (a === null || b === null ? '–' : (Math.abs(b - a) < 5 ? '0,0' : (b - a > 0 ? '+' : '\u2212') + fmtNum(b - a))) + '</b></div></div>';
    h += '<p class="tp-info">' + esc(txt + why) + '</p>';
    var drops = moveDrops(sp), worst = null;
    Object.keys(drops).forEach(function (k) { if (worst === null || drops[k] > drops[worst]) worst = k; });
    if (sp.analysed && worst !== null && drops[worst] >= 50) {
      var wm = sp.hist[worst];
      h += '<p class="tp-note">Najväčšia strata: <b>' + esc(moveLabel(wm, true)) + '</b> (o ' + fmtNum(drops[worst]) + ').</p>';
    }
    h += '<div class="sect">Rozbor partie ' + (sp.analysed ? '' : '<span class="hint">(motor hodnotí ťahy\u2026)</span>') + '</div>';
    h += '<p class="tp-note">Klikni na ťah v partii, alebo potiahni figúrku a skúšaj iné ťahy za obe strany – na výsledok to nemá vplyv.</p>';
    h += '<div class="played game">' + gameHtml(sp, true) + '</div>';
    if (T.ana && T.ana.vars.length) {
      h += '<div class="sect">Tvoj skúšobný variant</div><div class="played">' + T.ana.vars.map(function (m, k) { return '<span class="pm">' + moveLabel(m, k === 0) + '</span>'; }).join(' ') +
        '</div><button class="btn small" id="anaBack">Späť na partiu</button>';
    }
    h += '<div class="tp-buttons"><button class="btn primary" id="spNext">Ďalšia partia</button><button class="btn" id="spSame">Rovnaká pozícia znova</button>' +
      '<button class="btn" id="spSetup">Zmeniť nastavenie</button></div>';
    $('trainPanel').innerHTML = h;
    updateTrainButtons();
  }

  /* ---------- rozbor po partii ---------- */
  function anaFens() { var sp = T.sp; return [sp.fen0].concat(sp.hist.map(function (h) { return h.fen; })); }
  function anaShow() {
    var sp = T.sp, A = T.ana;
    var fen, last = null;
    if (A.vars.length) { fen = A.varChess.fen(); var lv = A.vars[A.vars.length - 1]; last = [lv.from, lv.to]; }
    else {
      fen = anaFens()[A.idx];
      if (A.idx > 0) { var hm = sp.hist[A.idx - 1]; last = [hm.from, hm.to]; }
      else { var n0 = nodeAt(sp.line, sp.startIdx); last = n0.from ? [n0.from, n0.to] : null; }
    }
    T.fen = fen; T.last = last;
    drawBoard(fen, last, [], []);
    $('boardTitle').textContent = 'Sparing · rozbor';
    $('turnInfo').hidden = false;
    $('turnInfo').textContent = 'na ťahu ' + sideName(fen.split(' ')[1]);
    Array.prototype.forEach.call($('trainPanel').querySelectorAll('.gm'), function (el) {
      el.classList.toggle('cur', !A.vars.length && +el.dataset.k === A.idx);
    });
    liveEval(fen);
    updateTrainButtons();
  }
  function liveEval(fen) {
    var ch = new Chess(fen);
    anaSetPosition(fen, true);
    setMsg(ch.game_over() ? (ch.in_checkmate() ? 'Mat.' : 'Remíza.') : 'Rozbor partie – tri najlepšie ťahy ukazuje analýza vpravo hore. Klik na ťah v analýze ho pridá do skúšobného variantu.', 'info');
    return;
  }
  function liveEvalOld(fen) {
    var A = T.ana, tok = ++A.tok;
    var ch = new Chess(fen);
    if (ch.game_over()) { setMsg(ch.in_checkmate() ? 'Mat.' : 'Remíza.', 'info'); return; }
    setMsg('Motor počíta\u2026', 'info');
    clearTimeout(A.timer);
    A.timer = setTimeout(function () {
      Engine.go(fen, { depth: 15, movetime: 1500, front: true }).then(function (r) {
        if (!T.ana || tok !== T.ana.tok || !r || !r.main) return;
        var best = '';
        if (r.main.pv.length) {
          var c2 = new Chess(fen), mn = +fen.split(' ')[5];
          var mv = c2.move({ from: r.main.pv[0].slice(0, 2), to: r.main.pv[0].slice(2, 4), promotion: r.main.pv[0][4] || undefined });
          if (mv) best = ' · najlepšie ' + moveLabel({ san: mv.san, color: mv.color, moveNumber: mn }, true);
        }
        setMsg('Motor: ' + fmtEval(Engine.whitePov(r.main.cp, fen)) + best + ' (hĺbka ' + r.main.depth + ')', 'info');
      });
    }, 150);
  }
  function anaUserMove(from, to, promoP) {
    var A = T.ana;
    var c = A.vars.length ? A.varChess : new Chess(T.fen);
    var piece = c.get(from);
    var promo = piece && piece.type === 'p' && (to[1] === '8' || to[1] === '1') ? (promoP || 'q') : undefined;
    var mn = +c.fen().split(' ')[5];
    var mv = c.move(promo ? { from: from, to: to, promotion: promo } : { from: from, to: to });
    if (!mv) { drawBoard(T.fen, T.last, [], []); return; }
    A.varChess = c;
    A.vars.push({ san: mv.san, color: mv.color, moveNumber: mn, from: mv.from, to: mv.to });
    sparSummary();
    anaShow();
  }

  function bindSpar() {
    $('trainPanel').addEventListener('click', function (e) {
      if (T.mode !== 'spar') return;
      var t = e.target;
      if (t.closest('#optSpStart') && t.dataset.v) { S.settings.sparStart = t.dataset.v; save(); renderSetup(); return; }
      if (t.closest('#optSpLen') && t.dataset.v) { S.settings.sparLen = +t.dataset.v; save(); renderSetup(); return; }
      if (t.closest('#optSpElo') && t.dataset.v) { S.settings.sparElo = +t.dataset.v; save(); renderSetup(); return; }
      if (t.id === 'optSpSurp') { S.settings.sparSurprise = t.checked; save(); return; }
      if (t.id === 'spNext') { sparStart(false); return; }
      if (t.id === 'spSame') { sparStart(true); return; }
      if (t.id === 'spSetup') { Engine.stopAll(); T.ana = null; anaSetPosition(null, false); renderSetup(); return; }
      if (t.id === 'anaBack' && T.ana) { T.ana.vars = []; T.ana.varChess = null; sparSummary(); anaShow(); return; }
      var gm = t.closest('.gm');
      if (gm && T.ana) { T.ana.idx = +gm.dataset.k; T.ana.vars = []; T.ana.varChess = null; sparSummary(); anaShow(); }
    });
  }

  /* ===================================================================
     MOTIVÁCIA – krok 5: šprint, denná séria, odznaky
     =================================================================== */
  var MSTORE = KEYS + 'motivacia';
  var MV = null, MVRAW = null, SPR = null;

  function pad2(n) { return ('0' + n).slice(-2); }
  function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function mvLoad() {
    var raw;
    try { raw = localStorage.getItem(MSTORE); } catch (e) { raw = null; }
    if (MV && raw === MVRAW) return MV;                    // nič sa nezmenilo (ani z inej karty prehliadača)
    MVRAW = raw;
    try { MV = JSON.parse(raw || 'null'); } catch (e2) { MV = null; }
    if (!MV || !MV.days) MV = { v: 1, days: {}, badges: {} };
    if (!MV.badges) MV.badges = {};
    return MV;
  }
  function mvSave() { if (WEB) syTouch(); var raw = JSON.stringify(MV); try { localStorage.setItem(MSTORE, raw); MVRAW = raw; } catch (e) { /* nič */ } }
  function mvDay() { var m = mvLoad(), k = dayKey(); return m.days[k] || (m.days[k] = { a: 0, c: false }); }
  function mvAnswer() { mvDay().a++; mvSave(); if (OWN) owAnswer(); updateStreakChip(); }
  /* Séria je spoločná pre repertoáre zo stránky aj pre vlastné otvorenia. Dni z druhej strany (MVX) sa držia bokom:
     len sa pripočítajú, nikdy sa neukladajú medzi vlastné, inak by sa pri ďalšom zápise počítali dvakrát. */
  var MVX = {};
  function mvOther(dni) {
    MVX = {};
    Object.keys(dni || {}).forEach(function (k) { var v = dni[k]; MVX[k] = v && typeof v === 'object' ? { a: +v.a || 0, c: !!v.c } : { a: +v || 0, c: false }; });
    updateStreakChip();
  }
  function dayAll(k) {
    var a = mvLoad().days[k], b = MVX[k];
    return a && b ? { a: (a.a || 0) + b.a, c: !!(a.c || b.c) } : a || b || null;
  }
  function mvCheckCleared() {
    if (!S.data) return;
    var d = mvDay();
    if (!d.c && d.a > 0 && reviewCounts().due === 0) { d.c = true; mvSave(); }
    updateStreakChip();
  }

  /* deň sa počíta: vyčistené opakovanie (nič nie je na rade) alebo aspoň 10 odpovedí */
  function dayOk(d) { return !!d && (d.c || d.a >= 10); }
  function streak() {
    var m = mvLoad(), d = new Date(), n = 0;
    var today = dayOk(dayAll(dayKey(d))), all = {};
    if (!today) d.setDate(d.getDate() - 1);
    while (dayOk(dayAll(dayKey(d)))) { n++; d.setDate(d.getDate() - 1); }
    var best = 0, run = 0, prev = null;
    Object.keys(m.days).concat(Object.keys(MVX)).forEach(function (k) { all[k] = 1; });
    Object.keys(all).sort().forEach(function (k) {
      if (!dayOk(dayAll(k))) { run = 0; prev = null; return; }
      var t = new Date(k + 'T12:00:00');
      run = prev && Math.round((t - prev) / 86400000) === 1 ? run + 1 : 1;
      prev = t;
      if (run > best) best = run;
    });
    return { n: n, today: today, best: Math.max(best, n) };
  }
  function updateStreakChip() {
    var el = $('streakChip'), s = streak();
    el.textContent = 'Séria ' + s.n + ' ' + plural(s.n, 'deň', 'dni', 'dní');
    el.classList.toggle('done', s.today);
    el.title = s.today ? 'Dnes máš splnené.' : 'Dnes ešte nesplnené: vyčisti opakovanie alebo odpovedz aspoň na 10 ťahov.';
  }

  /* ---------- odznaky ---------- */
  var BADGES = [
    { id: 'streak7', name: 'Týždeň v kuse', desc: 'Denná séria 7 dní' },
    { id: 'streak30', name: 'Mesiac v kuse', desc: 'Denná séria 30 dní' },
    { id: 'perfect', name: 'Bez chyby', desc: 'Relácia s aspoň 20 otázkami bez jedinej chyby' },
    { id: 'blind', name: 'Naslepo', desc: 'Relácia naslepo s aspoň 10 otázkami bez chyby a bez pohľadu na pozíciu' },
    { id: 'sprint60', name: 'Šprintér', desc: 'Šprint 60 s: aspoň 15 správnych ťahov' },
    { id: 'sprint120', name: 'Vytrvalec', desc: 'Šprint 120 s: aspoň 25 správnych ťahov' },
    { id: 'open50', name: 'Na polceste', desc: 'Otvorenie zvládnuté na 50 %', perFile: true },
    { id: 'open80', name: 'Majster otvorenia', desc: 'Otvorenie zvládnuté na 80 %', perFile: true },
    { id: 'line', name: 'Majster variantu', desc: 'Všetky tvoje ťahy v kapitole na úrovni 5', perChapter: true }
  ];
  function award(key, label) {
    var m = mvLoad();
    if (m.badges[key]) return false;
    m.badges[key] = { d: dayKey(), label: label };
    mvSave();
    toast('Nový odznak: ' + label);
    return true;
  }
  function checkBadges(ctx) {
    ctx = ctx || {};
    var s = streak();
    if (s.n >= 7) award('streak7', 'Týždeň v kuse');
    if (s.n >= 30) award('streak30', 'Mesiac v kuse');
    if (ctx.perfect) award('perfect', 'Bez chyby');
    if (ctx.blind) award('blind', 'Naslepo');
    if (ctx.sprint) {
      if (ctx.sprint.secs === 60 && ctx.sprint.count >= 15) award('sprint60', 'Šprintér');
      if (ctx.sprint.secs === 120 && ctx.sprint.count >= 25) award('sprint120', 'Vytrvalec');
    }
    if (!S.data) return;
    var plan = fullPlan(), recs = pgLoad().recs, now = Date.now(), f = S.fileName;
    var sm = Progress.summarize(plan.pool.map(function (q) { return q.key; }), recs, now);
    if (sm.total && sm.pct >= 50) award('open50|' + f, 'Na polceste – ' + repName());
    if (sm.total && sm.pct >= 80) award('open80|' + f, 'Majster otvorenia – ' + repName());
    chapters().forEach(function (c) {
      var ck = chapterKeys(c.index);
      if (ck.length && ck.every(function (k) { return recs[k] && recs[k].l === 5; })) {
        award('line|' + f + '|' + c.index, 'Majster variantu – kap. ' + c.index);
      }
    });
  }

  function toast(text, ms) {
    var box = $('toasts'), el = document.createElement('div');
    el.className = 'toast';
    el.textContent = text;
    box.appendChild(el);
    setTimeout(function () { el.classList.add('show'); }, 20);
    setTimeout(function () { el.classList.remove('show'); setTimeout(function () { el.remove(); }, 400); }, ms || 4500);
  }

  function badgesHtml() {
    var m = mvLoad(), f = S.fileName, s = streak();
    var earned = 0;
    var cards = BADGES.map(function (b) {
      var keys = Object.keys(m.badges).filter(function (k) {
        if (b.perChapter) return k.indexOf('line|' + f + '|') === 0;
        if (b.perFile) return k === b.id + '|' + f;
        return k === b.id;
      });
      var got = keys.length > 0;
      if (got) earned++;
      var extra = '';
      if (b.perChapter && got) {
        extra = '<div class="bd-x">' + keys.length + '\u00D7: kap. ' + keys.map(function (k) { return k.split('|')[2]; })
          .sort(function (a, c) { return a - c; }).join(', ') + '</div>';
      } else if (got) {
        var dd = m.badges[keys[0]].d.split('-');
        extra = '<div class="bd-x">získaný ' + (+dd[2]) + '. ' + (+dd[1]) + '. ' + dd[0] + '</div>';
      }
      return '<div class="badge' + (got ? ' got' : '') + '"><div class="bd-n">' + esc(b.name) + '</div><div class="bd-d">' + esc(b.desc) + '</div>' + extra + '</div>';
    }).join('');
    var sp = (pgLoad().meta.sprint) || {};
    return '<div class="sect">Motivácia</div>' +
      '<div class="tp-facts"><div><b>' + s.n + '</b>' + plural(s.n, 'deň', 'dni', 'dní') + ' v sérii' + (s.today ? '' : ' (dnes ešte nie)') + '</div>' +
      '<div><b>' + s.best + '</b>najdlhšia séria</div>' +
      '<div><b>' + (sp.s60 || 0) + ' / ' + (sp.s120 || 0) + '</b>rekord šprintu 60 s / 120 s</div></div>' +
      '<p class="hint">Deň sa do série počíta, keď vyčistíš opakovanie alebo odpovieš aspoň na 10 ťahov.</p>' +
      '<div class="sect">Odznaky (' + earned + ' z ' + BADGES.length + ')</div><div class="badges">' + cards + '</div>';
  }

  /* ---------- šprint ---------- */
  function sprintRecord(secs) { var sp = pgLoad().meta.sprint || {}; return sp['s' + secs] || 0; }

  var SPR_MIN = 15;                                         // menej pozícií by sa v šprinte opakovalo dookola a rekord by nič nehovoril
  function renderSprintSetup(h) {
    var st = S.settings, p = T.plan, kn = knownPool(p).length, need = Math.min(SPR_MIN, p.pool.length);
    h += '<div class="tp-facts">' + knownFacts(kn, p.pool.length) +
      '<div><b>' + sprintRecord(60) + '</b>rekord 60 s</div><div><b>' + sprintRecord(120) + '</b>rekord 120 s</div></div>';
    h += '<div class="row"><label class="lbl">Čas</label><div class="seg" id="optSprTime">' + [60, 120].map(function (n) {
      return '<button data-v="' + n + '" class="' + (st.sprintSecs === n ? 'on' : '') + '">' + n + ' s</button>';
    }).join('') + '</div></div>';
    if (p.pool.length && kn < need) h += learnFirst('Na šprint potrebuješ vo vybraných kapitolách aspoň ' + need + ' prebratých pozícií, zatiaľ máš ' + kn + '. Nauč sa ďalšiu líniu alebo vyber viac kapitol.');
    else if (p.pool.length) h += '<button class="btn primary big" id="tStart">Začať</button>';
    else h += '<p class="tp-warn">Vo vybranom rozsahu nie je žiadny tvoj ťah. Skontroluj farbu, kapitoly a rozsah ťahov vľavo.</p>';
    h += '<p class="tp-note" style="margin-top:14px">Pozície idú rýchlo za sebou bez prehrávania cesty. Prvý ťah, ktorý nie je z prípravy, šprint ukončí – presnosť je dôležitejšia než rýchlosť. ' +
      'Ťah z podvariantu alebo ťah, ktorý motor uzná ako rovnako dobrý, sa nepočíta ako chyba. Rekord je počet správnych ťahov.</p>';
    $('trainPanel').innerHTML = h;
    setMsg(p.pool.length && kn < need ? 'Na šprint máš zatiaľ málo prebratých pozícií.' : 'Vyber čas a klikni na Začať.', 'info');
    $('trainNote').hidden = true;
    drawBoard(PGNParser.DEFAULT_FEN, null, [], []);
    $('boardTitle').textContent = MODE_NAMES.sprint;
    $('turnInfo').hidden = true;
    updateTrainButtons();
  }

  function sprintStart() {
    var p = T.plan;
    var kp = p ? knownPool(p) : [];
    if (!kp.length || kp.length < Math.min(SPR_MIN, p.pool.length)) return;
    T.active = true; T.awaitNext = null;
    T.stats = { points: 0, bonus: 0, asked: 0, firstOk: 0, streak: 0, best: 0, up: 0, down: 0, fresh: 0 };
    T.log = [];
    document.body.classList.add('session');
    $('trainNote').hidden = true;
    var secs = S.settings.sprintSecs;
    SPR = { secs: secs, count: 0, queue: shuffle(kp), qi: -1, endAt: Date.now() + secs * 1000, done: false, timer: null };
    SPR.timer = setInterval(sprintTick, 100);
    sprintNext();
  }
  function sprintLeft() { return SPR ? Math.max(0, SPR.endAt - Date.now()) : 0; }
  function clockText(ms) { var s = Math.ceil(ms / 1000); return Math.floor(s / 60) + ':' + pad2(s % 60); }
  function sprintTick() {
    if (!SPR || SPR.done) return;
    var left = sprintLeft();
    var c = $('sprClock');
    if (c) { c.textContent = clockText(left); c.classList.toggle('low', left < 10000); }
    if (T.active) $('boardTitle').textContent = 'Šprint · ' + clockText(left) + ' · správne ' + SPR.count;
    if (left <= 0 && !T.busy) sprintEnd('time');
  }
  function sprintNext() {
    if (!SPR || SPR.done) return;
    if (sprintLeft() <= 0) { sprintEnd('time'); return; }
    SPR.qi++;
    if (SPR.qi >= SPR.queue.length) { SPR.queue = shuffle(SPR.queue); SPR.qi = 0; }
    var q = SPR.queue[SPR.qi];
    T.item = { line: q.line, i: q.i, key: q.key, kind: 'test' };
    T.L = q.line;
    T.repeatUntil = -1; T.rewound = {}; T.lineStat = { asked: 0, ok: 0 };
    ask(q.i);
  }
  function sprintCorrect() {
    SPR.count++;
    renderSprintPanel();
    if (sprintLeft() <= 0) { sprintEnd('time'); return; }
    later(sprintNext, 180);
  }
  function sprintError(mv, label, res) {
    var exp = T.expected;
    T.waiting = false;
    T.stats.asked++;
    var px = pgApply(pKey(exp.parent.fen), 'bad', Date.now() - T.askTime, [mv.san]);
    if (px.change < 0) T.stats.down++;
    mvAnswer();
    T.log.push({ kind: 'bad', pts: 0, line: T.L, i: T.qIdx, node: exp, lvl: px.rec.l, chapter: T.L.chapter.index, wrong: [label] });
    sprintEnd('error', { label: label, exp: exp, comments: res && res.move ? res.move.comments : [] });
  }
  function sprintEnd(reason, err) {
    if (!SPR || SPR.done) return;
    SPR.done = true;
    clearInterval(SPR.timer);
    clearTimeout(T.timer);
    promoClose();
    T.active = false; T.waiting = false; T.busy = false;
    document.body.classList.remove('session');
    clearSel();
    var meta = pgLoad().meta, sp = meta.sprint || (meta.sprint = {});
    var prevRec = sp['s' + SPR.secs] || 0, isRec = SPR.count > prevRec;
    if (isRec) { sp['s' + SPR.secs] = SPR.count; pgSave(); }
    var h = '<div class="tp-title">Šprint ' + SPR.secs + ' s – výsledok</div>';
    h += '<div class="spr-big">' + SPR.count + '</div><div class="spr-sub">' + plural(SPR.count, 'správny ťah', 'správne ťahy', 'správnych ťahov') + '</div>';
    h += isRec ? '<p class="tp-ok">Nový rekord!' + (prevRec ? ' Predošlý bol ' + prevRec + '.' : '') + '</p>'
      : '<p class="tp-note">Tvoj rekord: ' + prevRec + '.</p>';
    h += '<p class="tp-info">' + ({ time: 'Čas vypršal.', stop: 'Šprint si ukončil.', error: 'Šprint skončil chybou.' }[reason] || '') + '</p>';
    if (err) {
      h += '<p class="tp-note">Zahral si <b>' + esc(err.label) + '</b>, v príprave je <b>' + esc(moveLabel(err.exp, true)) + '</b> (kapitola ' + T.L.chapter.index + ').</p>';
      T.fen = err.exp.parent.fen;
      T.last = err.exp.parent.from ? [err.exp.parent.from, err.exp.parent.to] : null;
      drawBoard(T.fen, T.last, [{ c: 'V', f: err.exp.from, t: err.exp.to }], []);
      if (err.comments && err.comments.length) showNoteText('K ťahu ' + err.label + ' autor píše:', err.comments);
      setMsg('Správny ťah: ' + moveLabel(err.exp, true) + '.', 'bad');
    } else {
      setMsg('Šprint skončil: ' + SPR.count + ' ' + plural(SPR.count, 'správny ťah', 'správne ťahy', 'správnych ťahov') + '.', 'ok');
    }
    h += '<div class="tp-buttons"><button class="btn primary" id="sprAgain">Znova</button><button class="btn" id="fView">' + backText() + '</button></div>';
    $('trainPanel').innerHTML = h;
    $('boardTitle').textContent = 'Šprint – výsledok';
    $('turnInfo').textContent = '';
    T.awaitNext = function () { sprintStart(); };
    mvCheckCleared();
    checkBadges({ sprint: { secs: SPR.secs, count: SPR.count } });
    refreshProgressViews();
    updateTrainButtons();
  }
  function renderSprintPanel() {
    if (!SPR) return;
    var h = '<div class="tp-title">Šprint ' + SPR.secs + ' s</div>' +
      '<div class="spr-clock' + (sprintLeft() < 10000 ? ' low' : '') + '" id="sprClock">' + clockText(sprintLeft()) + '</div>' +
      '<div class="scores"><div><span>Správne</span><b>' + SPR.count + '</b></div><div><span>Rekord</span><b>' + sprintRecord(SPR.secs) + '</b></div></div>' +
      '<p class="tp-note">Prvý ťah mimo prípravy šprint ukončí.</p>';
    if (T.L) h += '<div class="sect-ch">Kapitola ' + T.L.chapter.index + ' · ' + esc(dispText(T.L.chapter.name)) + '</div>';
    $('trainPanel').innerHTML = h;
  }

  function bindMotiv() {
    $('trainPanel').addEventListener('click', function (e) {
      var t = e.target;
      if (T.mode !== 'sprint') return;
      if (t.closest('#optSprTime') && t.dataset.v) { S.settings.sprintSecs = +t.dataset.v; save(); renderSetup(); return; }
      if (t.id === 'sprAgain') { sprintStart(); }
    });
    updateStreakChip();
  }

  /* ===================================================================
     KNIŽNICA REPERTOÁROV A ZÁLOHA – krok 7
     Program si pamätá viac súborov PGN. Texty súborov sú od verzie 2.2 vo veľkom úložisku prehliadača (IndexedDB),
     zoznam (názov, počet kapitol, výber kapitol, kedy bol naposledy otvorený), pokrok a nastavenie v malom úložisku
     (localStorage, asi 5 MB). V pamäti programu je len text otvoreného repertoára.
     Keď prehliadač veľké úložisko nedovolí, texty zostávajú v malom ako vo verziách 1.7 až 2.1.
     Pokrok zostáva tam, kde bol: pod názvom súboru. Záloha je jeden súbor so všetkým, čo si program pamätá.
     =================================================================== */
  var APPKEY = KEYS;
  var LSTORE = APPKEY + 'kniznica', TSTORE = APPKEY + 'pgn.', BSTORE = APPKEY + 'zaloha', RSTORE = APPKEY + '~rezerva';
  var LIB_RESERVE = 300000;            // toľko znakov musí po uložení súboru zostať voľných – pokrok má prednosť pred knižnicou
  var LIB_SPACE = 5000000;             // približná veľkosť úložiska prehliadača (znaky)
  var LIB_DAY = 86400000;
  var BAK_AFTER = 14, BAK_AGAIN = 7;   // pripomienka zálohy: po toľkých dňoch bez zálohy, najviac raz za toľko dní
  var LIBROWS = [];

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) { /* nič */ } }
  function appKeys() {
    var out = [];
    try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf(APPKEY) === 0 && k !== RSTORE) out.push(k); } } catch (e) { /* nič */ }
    return out;
  }
  /* zoznam sa pred každou zmenou číta znova – program môže byť otvorený vo viacerých kartách */
  function libRead() {
    var L = null;
    try { L = JSON.parse(lsGet(LSTORE) || 'null'); } catch (e) { L = null; }
    return L && L.files ? L : { v: 1, files: {} };
  }
  function libWrite(L) { try { localStorage.setItem(LSTORE, JSON.stringify(L)); return true; } catch (e) { return false; } }
  function libHasText(name) { return TX.names[TSTORE + name] === 1 || appKeys().indexOf(TSTORE + name) >= 0; }      // bez čítania celého textu

  /* ---------- texty súborov vo veľkom úložisku ---------- */
  var TX = { db: null, names: {} };      // names: ktoré texty sú vo veľkom úložisku (kľúč s predponou TSTORE)
  /* jedna operácia: work dostane úložisko, done(podarilo sa, výsledok) sa zavolá až po dokončení zápisu */
  function txRun(mode, work, done) {
    var t, req = null, end = false;
    function fin(ok) { if (end) return; end = true; done(ok, ok && req ? req.result : null); }
    if (!TX.db) { fin(false); return; }
    try {
      t = TX.db.transaction('pgn', mode);
      t.oncomplete = function () { fin(true); };
      t.onabort = t.onerror = function () { fin(false); };
      req = work(t.objectStore('pgn')) || null;
    } catch (e) { try { if (t) t.abort(); } catch (e2) { /* nič */ } fin(false); }
  }
  function txNames(done) {
    txRun('readonly', function (o) { return o.getAllKeys(); }, function (ok, keys) {
      if (ok) { TX.names = {}; keys.forEach(function (k) { TX.names[TSTORE + k] = 1; }); }
      done();
    });
  }
  function txOpen(done) {
    var end = false, rq, timer = setTimeout(function () { fin(null); }, 4000);      // úložisko neodpovedá: program ide ďalej bez neho
    function fin(db) {
      if (end) { if (db) db.close(); return; }
      end = true; clearTimeout(timer);
      TX.db = db;
      if (!db) { done(); return; }
      db.onversionchange = function () { db.close(); TX.db = null; };
      txMove(function () { txNames(done); });
    }
    try {
      rq = indexedDB.open(OWN ? 'otvorenia-vlastne-' + OWN.user : 'treningOtvorenia', 1);
      rq.onupgradeneeded = function () { rq.result.createObjectStore('pgn'); };
      rq.onsuccess = function () { fin(rq.result); };
      rq.onerror = function () { fin(null); };
    } catch (e) { fin(null); }
  }
  /* texty uložené staršou verziou sa presunú do veľkého úložiska; v malom sa zmažú až po dokončenom zápise */
  function txMove(done) {
    var keys = appKeys().filter(function (k) { return k.indexOf(TSTORE) === 0; });
    if (!keys.length) { done(); return; }
    txRun('readwrite', function (o) { keys.forEach(function (k) { o.put(lsGet(k), k.slice(TSTORE.length)); }); }, function (ok) {
      if (ok) keys.forEach(lsDel);
      done();
    });
  }
  function libText(name, done) {
    txRun('readonly', function (o) { return o.get(name); }, function (ok, text) { done(typeof text === 'string' ? text : lsGet(TSTORE + name)); });
  }
  function libPut(name, text, done) {
    if (!TX.db) { done(libStoreText(name, text)); return; }
    txRun('readwrite', function (o) { o.put(text, name); }, function (ok) {
      if (ok) { TX.names[TSTORE + name] = 1; lsDel(TSTORE + name); done(true); }
      else libDrop(name, function () { done(false); });       // starý text pod tým istým názvom by neskôr klamal
    });
  }
  function libDrop(name, done) {
    lsDel(TSTORE + name); delete TX.names[TSTORE + name];
    txRun('readwrite', function (o) { o['delete'](name); }, function () { done(); });
  }
  /* všetky texty naraz (pre zálohu): { kľúč s predponou: text }; null = texty sa nepodarilo prečítať */
  function libAllTexts(done) {
    var out = {};
    appKeys().forEach(function (k) { if (k.indexOf(TSTORE) === 0) out[k] = lsGet(k); });
    if (!TX.db) { done(out); return; }
    txRun('readonly', function (o) {
      o.openCursor().onsuccess = function (e) {
        var c = e.target.result;
        if (c) { out[TSTORE + c.key] = c.value; c['continue'](); }
      };
    }, function (ok) { done(ok ? out : null); });
  }
  function libHas(name) { var e = libRead().files[name]; return !!(e && e.stored) && libHasText(name); }

  /* Uloží text súboru do malého úložiska (len keď veľké nie je). Po uložení musí zostať voľná rezerva na pokrok; ak nezostane, súbor sa neuloží
     (program s ním pracuje ďalej, len si ho nezapamätá). */
  function libStoreText(name, text) {
    var key = TSTORE + name;
    try {
      if (lsGet(key) !== text) localStorage.setItem(key, text);
      try { localStorage.setItem(RSTORE, new Array(LIB_RESERVE + 1).join('x')); }
      catch (e2) { lsDel(RSTORE); lsDel(key); return false; }
      lsDel(RSTORE);
      return true;
    } catch (e) { lsDel(key); return false; }
  }

  /* stav, ktorý sa pamätá pre každý repertoár zvlášť: farba, vybrané kapitoly, otvorená kapitola, rozsah ťahov */
  function libState() {
    var st = S.settings;
    return { color: st.color, selected: st.selected.slice(), chapter: st.chapter, mvFrom: st.mvFrom, mvTo: st.mvTo, useMdl: st.useMdl, flip: st.flip };
  }
  /* zapíše otvorený repertoár do zoznamu; text súboru len vtedy, keď sa práve načítal (withText) */
  /* Prebraté pozície, ktoré sa pri dnešnom nastavení repertoára neopakujú (nevybraná kapitola, mimo rozsahu ťahov, druhá farba,
     ťah odstránený z PGN). Pamätajú sa ako krátke odtlačky, aby zatvorený repertoár ukazoval to isté číslo ako otvorený. */
  function libHash(k) { var h = 5381; for (var i = 0; i < k.length; i++) h = (h * 33 ^ k.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  function libOut() {
    var p = selPlan(), recs = pgLoad().recs, on = {}, out = [];
    if (!p) return '';
    p.pool.forEach(function (q) { on[q.key] = 1; });
    for (var k in recs) if (!on[k]) out.push(libHash(k));
    return out.join(' ');
  }
  function libTouch(withText) {
    if (WEB || !S.data || !S.fileName) return;               // na webe knižnica nie je
    var L = libRead(), e = L.files[S.fileName] || (L.files[S.fileName] = { added: Date.now() });
    e.title = S.data.title || ''; e.ch = S.data.chapters.length; e.size = S.pgnText.length; e.used = Date.now();
    e.st = libState();
    var fp = fullPlan();
    e.total = fp ? fp.pool.length : 0;
    e.out = libOut();
    e.rid = repId(S.data);
    S.pgnStored = !!e.stored;
    libWrite(L);
    if (withText) libKeep(S.fileName, S.pgnText);
  }
  /* stále označenie repertoára: [Repertoar "..."] v hlavičke ktorejkoľvek kapitoly (stačí v prvej) */
  function repId(data) {
    var id = '';
    data.chapters.some(function (c) {
      return Object.keys(c.headers).some(function (k) {
        if (k.toLowerCase() === 'repertoar') id = String(c.headers[k]).trim();
        return !!id && id !== '?';
      });
    });
    return id === '?' ? '' : id;
  }
  /* Nový názov súboru, ale označenie repertoára už v knižnici je: po súhlase prejde pokrok, nastavenie aj odznaky k novému
     názvu a starý záznam zmizne. Bez súhlasu je to samostatná kópia s vlastným pokrokom (napr. na skúšanie). */
  function libRename(data, name) {
    var id = repId(data), L = libRead(), old = null;
    if (WEB || !id || L.files[name] || lsGet(PSTORE + name)) return false;
    Object.keys(L.files).forEach(function (n) { if (L.files[n].rid === id && (!old || (L.files[n].used || 0) > (L.files[old].used || 0))) old = n; });
    if (!old) return false;
    if (!confirm('Tento repertoár už máš v knižnici pod názvom \u201E' + old + '\u201C.\n\nOK – pokračovať v jeho pokroku; nový súbor nahradí starý.\n' +
      'Zrušiť – načítať ho ako samostatnú kópiu s pokrokom od nuly.')) return false;
    var pr = lsGet(PSTORE + old);
    lsDel(PSTORE + old);                                     // najprv uvoľniť miesto, potom zapísať pod novým názvom
    if (pr != null) {
      try { localStorage.setItem(PSTORE + name, pr); }
      catch (e) { try { localStorage.setItem(PSTORE + old, pr); } catch (e2) { /* nič */ } return false; }
    }
    L.files[name] = L.files[old]; L.files[name].stored = false; delete L.files[old];
    libWrite(L);
    var m = mvLoad(), hit = false;
    Object.keys(m.badges).forEach(function (k) {
      var p = k.split('|');
      if (p[1] === old) { p[1] = name; m.badges[p.join('|')] = m.badges[k]; delete m.badges[k]; hit = true; }
    });
    if (hit) mvSave();
    libDrop(old, function () { if (libIsOpen()) renderLib(); });
    toast('Pokrok zo súboru \u201E' + old + '\u201C pokračuje v súbore \u201E' + name + '\u201C.', 9000);
    return true;
  }
  function libKeep(name, text) {
    var tell = S.tellStore === true;
    S.tellStore = false;
    libPut(name, text, function (ok) {
      var L = libRead(), e = L.files[name];
      if (!e) { libDrop(name, function () { /* medzitým odstránený */ }); return; }
      e.stored = ok;
      libWrite(L);
      if (name === S.fileName) S.pgnStored = ok;
      if (libIsOpen()) renderLib();
      if (!ok && tell) {
        toast('Súbor sa nepodarilo uložiť do pamäte prehliadača – na disku alebo v prehliadači nie je dosť miesta. Program si ho nezapamätá, ' +
          'pri ďalšom otvorení ho načítaj znova. Pokrok sa ukladá normálne.', 14000);
      }
    });
  }

  /* ---------- čísla pri repertoári ---------- */
  function libStats(name, e) {
    var d = null, eod = endOfToday(), now = Date.now();
    var s = { seen: 0, due: 0, mastered: 0, color: null, total: 0, pct: null };
    if (name === S.fileName && S.data) {                    // otvorený repertoár: tie isté čísla ako pri Opakovaní a v karte Pokrok
      var fp = fullPlan(), sm = Progress.summarize(fp.pool.map(function (q) { return q.key; }), pgLoad().recs, now);
      s.seen = sm.seen; s.mastered = sm.mastered; s.total = sm.total; s.pct = sm.pct; s.due = reviewCounts().due; s.color = S.settings.color;
      return s;
    }
    try { d = JSON.parse(lsGet(PSTORE + name) || 'null'); } catch (e) { d = null; }
    var recs = d && d.recs ? d.recs : {}, out = {};
    if (e && e.out) e.out.split(' ').forEach(function (h) { out[h] = 1; });
    for (var k in recs) {
      s.seen++;
      if (recs[k].d <= eod && !(e && e.out && out[libHash(k)])) s.due++;
      if (Progress.isMastered(recs[k], now)) s.mastered++;
    }
    s.color = d && d.meta && (d.meta.color === 'w' || d.meta.color === 'b') ? d.meta.color : null;
    return s;
  }
  function agoText(t) {
    if (!t) return '';
    var d0 = new Date(); d0.setHours(0, 0, 0, 0);
    if (t >= d0.getTime()) return 'dnes';
    var n = Math.floor((d0.getTime() - t) / LIB_DAY) + 1;
    if (n === 1) return 'včera';
    if (n < 31) return 'pred ' + n + ' dňami';
    var d = new Date(t);
    return d.getDate() + '. ' + (d.getMonth() + 1) + '. ' + d.getFullYear();
  }
  function libUsage() {
    var n = 0;
    appKeys().forEach(function (k) { n += k.length + (lsGet(k) || '').length; });
    return n;
  }

  /* ---------- okno Knižnica ---------- */
  function libRows() {
    var L = libRead(), rows = [], keys = appKeys();
    Object.keys(L.files).forEach(function (name) {
      var e = L.files[name];
      rows.push({ name: name, e: e, file: !!e.stored && libHasText(name), cur: name === S.fileName && !!S.data });
    });
    keys.forEach(function (k) {                             // pokrok zo starších verzií, ku ktorému program nemá súbor
      if (k.indexOf(PSTORE) !== 0) return;
      var name = k.slice(PSTORE.length);
      if (!name || L.files[name]) return;
      rows.push({ name: name, e: {}, file: false, cur: false });
    });
    rows.forEach(function (r) { r.s = libStats(r.name, r.e); });
    rows = rows.filter(function (r) { return r.file || r.cur || r.s.seen > 0; });      // bez súboru aj bez pokroku: nie je čo ukázať
    rows.sort(function (a, b) {
      if (a.cur !== b.cur) return a.cur ? -1 : 1;
      if (a.file !== b.file) return a.file ? -1 : 1;
      return (b.e.used || 0) - (a.e.used || 0) || (a.name < b.name ? -1 : 1);
    });
    return rows;
  }
  /* Červené číslo na tlačidle Knižnica: koľko pozícií je dnes na rade vo všetkých uložených repertoároch spolu.
     Ostatné repertoáre sa počítajú len pri zmene (fresh) alebo keď začne nový deň; otvorený po každej odpovedi. */
  var LIBDUE = null;
  function updateLibBadge(fresh) {
    var b = $('libBadge'), day = todayStr();
    if (WEB) return;
    if (fresh || !LIBDUE || LIBDUE.day !== day || LIBDUE.name !== S.fileName) {
      LIBDUE = { day: day, name: S.fileName, sum: 0, n: 0 };
      var L = libRead();
      Object.keys(L.files).forEach(function (name) {
        if ((name === S.fileName && S.data) || !L.files[name].stored || !libHasText(name)) return;
        var d = libStats(name, L.files[name]).due;
        if (d) { LIBDUE.sum += d; LIBDUE.n++; }
      });
    }
    var cur = S.data ? reviewCounts().due : 0, all = LIBDUE.sum + cur, n = LIBDUE.n + (cur ? 1 : 0);
    b.hidden = !all;
    b.textContent = all || '';
    b.title = 'Dnes na opakovanie spolu: ' + all + ' ' + plural(all, 'pozícia', 'pozície', 'pozícií') + ' v ' + n + ' ' + (n === 1 ? 'repertoári' : 'repertoároch');
  }
  function renderLib() {
    var rows = LIBROWS = libRows(), h = '';
    if (!rows.length) h = '<p class="hint">Knižnica je prázdna. Načítaj prvý súbor PGN – program si ho zapamätá a nabudúce ho otvoríš jedným kliknutím.</p>';
    rows.forEach(function (r, i) {
      var e = r.e, s = r.s, total = r.cur ? s.total : (e.total || 0);
      var pct = r.cur ? s.pct : (total ? Math.round(100 * s.mastered / total) : null);
      var col = s.color || (e.st && e.st.color) || null;
      var sub = [];
      if (e.title) sub.push(esc(e.title));
      if (e.ch) sub.push(e.ch + ' ' + plural(e.ch, 'kapitola', 'kapitoly', 'kapitol'));
      if (col) sub.push('za ' + (col === 'w' ? 'bieleho' : 'čierneho'));
      if (e.used && !r.cur) sub.push('naposledy ' + agoText(e.used));
      if (!r.file && !r.cur) sub = ['Súbor nie je uložený v prehliadači – načítaj ho znova. Pokrok je uložený.'];
      h += '<div class="lib-row' + (r.cur ? ' cur' : '') + (r.file || r.cur ? '' : ' nofile') + '" data-i="' + i + '">' +
        '<div class="lib-main"><div class="lib-name">' + esc(r.name)+ '</div>' +
        '<div class="lib-sub">' + (r.cur ? '<span class="lib-tag">otvorený</span>' : '') + sub.join(' · ') + '</div></div>' +
        '<div class="lib-stat lib-due' + (s.due ? ' due' : '') + '"><b>' + s.due + '</b>na rade dnes</div>' +
        '<div class="lib-stat"><b>' + s.seen + (total ? ' z ' + total : '') + '</b>prebraté pozície</div>' +
        '<div class="lib-stat"><b>' + (pct == null ? '–' : pct + ' %') + '</b>zvládnuté</div>' +
        '<div class="lib-act">' + (s.due && (r.file || r.cur) ? '<button class="btn small primary" data-review title="Otvoriť repertoár rovno v režime Opakovanie">Opakovať</button>' : '') +
        (r.cur ? '' : (r.file ? '<button class="btn small' + (s.due ? '' : ' primary') + '" data-open>Otvoriť</button>' : '<button class="btn small" data-load>Načítať súbor</button>')) +
        '<button class="btn small danger" data-del title="Odstrániť z knižnice aj s pokrokom">Odstrániť</button></div></div>';
    });
    $('libList').innerHTML = h;
    updateLibBadge(true);
    var used = Math.round(100 * libUsage() / LIB_SPACE), b = bakRead(), n = 0, size = 0;
    rows.forEach(function (r) { if (r.file) { n++; size += r.e.size || 0; } });
    $('libSpace').textContent = n + ' ' + plural(n, 'uložený repertoár', 'uložené repertoáre', 'uložených repertoárov') + ' (' +
      (size / 1000000).toFixed(1).replace('.', ',') + ' MB). ' + (TX.db ? 'Pokrok a nastavenie využívajú ' : 'Miesto v pamäti prehliadača: využitých ') + used + ' %' + (TX.db ? ' svojho miesta.' : '.');
    var days = b.last ? Math.floor((Date.now() - b.last) / LIB_DAY) : -1;
    $('bakInfo').innerHTML = (b.last
      ? 'Posledná záloha: <b>' + (function (d) { return d.getDate() + '. ' + (d.getMonth() + 1) + '. ' + d.getFullYear(); })(new Date(b.last)) + '</b> (' + agoText(b.last) + ').'
      : 'Zatiaľ žiadna záloha.') +
      ' Záloha je jeden súbor so všetkými repertoármi, pokrokom, bodmi, sériou, odznakmi a nastavením. Ulož si ho mimo prehliadača – ' +
      'ak sa údaje prehliadača vymažú, zo zálohy všetko obnovíš. Hodí sa aj na prenos do iného počítača.';
    $('bakInfo').classList.toggle('warn', days < 0 ? rows.some(function (r) { return r.s.seen > 0; }) : days >= BAK_AFTER);
  }
  function libShow() {
    if (WEB) return;
    renderLib(); $('libDialog').classList.add('show'); txNames(function () { if (libIsOpen()) renderLib(); }); }
  function libHide() { $('libDialog').classList.remove('show'); }
  function libIsOpen() { return $('libDialog').classList.contains('show'); }

  /* otvorí repertoár z knižnice aj s jeho výberom kapitol */
  /* review: po otvorení rovno prepnúť do režimu Opakovanie */
  function libOpen(name, review) {
    if (name === S.fileName && S.data) { libHide(); if (review) setMode('review'); return; }
    if (T.active && !confirm('Ukončiť rozbehnutý tréning? Odpovede, úrovne a body sú uložené, výsledok relácie sa už neukáže.')) return;
    libText(name, function (text) {
      var e = libRead().files[name];
      if (!e || text == null) { alert('Súbor \u201E' + name + '\u201C nie je uložený v prehliadači. Načítaj ho znova tlačidlom Načítať súbor.'); txNames(renderLib); return; }
      save();                                               // stav práve otvoreného repertoára
      libHide();
      var st = S.settings, x = e.st;
      if (x && x.selected) {
        if (x.color === 'w' || x.color === 'b') st.color = x.color;
        st.selected = x.selected.slice(); st.chapter = x.chapter || 1;
        st.mvFrom = x.mvFrom || null; st.mvTo = x.mvTo || null; st.useMdl = !!x.useMdl; st.flip = !!x.flip;
        S.fileName = name;
        loadPgnShown(text, name, false, review);
      } else {
        loadPgnShown(text, name, true, review);
      }
    });
  }
  function libRemove(name) {
    var s = libStats(name), cur = name === S.fileName && !!S.data;
    if (!confirm('Odstrániť \u201E' + name + '\u201C z knižnice? Zmaže sa uložený súbor aj jeho pokrok (' + s.seen + ' ' + plural(s.seen, 'pozícia', 'pozície', 'pozícií') +
      '). Nedá sa to vrátiť – ak ho ešte budeš potrebovať, ulož si najprv zálohu.')) return;
    var L = libRead();
    delete L.files[name];
    libWrite(L);
    lsDel(PSTORE + name);
    if (cur) { try { localStorage.setItem(STORE, JSON.stringify({ settings: S.settings, fileName: '' })); } catch (e) { /* nič */ } }
    libDrop(name, function () {
      if (cur) location.reload();                           // odstránený je otvorený repertoár: program sa otvorí nanovo bez súboru
      else renderLib();
    });
  }

  /* ---------- záloha ---------- */
  function bakRead() { var b = null; try { b = JSON.parse(lsGet(BSTORE) || 'null'); } catch (e) { b = null; } return b || {}; }
  function bakWrite(b) { try { localStorage.setItem(BSTORE, JSON.stringify(b)); } catch (e) { /* nič */ } }
  function downloadText(text, fileName) {
    var blob = new Blob([text], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  function bakCollect() {                                  // malé úložisko; texty súborov pridá libAllTexts
    var o = {};
    appKeys().forEach(function (k) { if (k !== BSTORE) { var v = lsGet(k); if (v != null) o[k] = v; } });
    return o;
  }
  /* záloha je rovnaká zo samostatného súboru aj z vlastných otvorení na stránke, preto má kľúče vždy s rovnakou predponou */
  var BAKKEY = 'treningOtvorenia.';
  function bakPrefix(keys, from, to) {
    var o = {};
    Object.keys(keys).forEach(function (k) { if (k.indexOf(from) === 0 && typeof keys[k] === 'string') o[to + k.slice(from.length)] = keys[k]; });
    return o;
  }
  function bakCount(keys) {
    var n = { files: 0, prog: 0 };
    Object.keys(keys).forEach(function (k) { if (k.indexOf(TSTORE) === 0) n.files++; else if (k.indexOf(PSTORE) === 0) n.prog++; });
    return n;
  }
  function bakSave() {
    if (S.data) save();
    libAllTexts(function (texts) {
      if (!texts) { alert('Zálohu sa nepodarilo vytvoriť – uložené repertoáre sa nedajú prečítať. Zatvor a znova otvor program a skús to ešte raz.'); return; }
      var now = new Date(), keys = bakCollect();
      Object.keys(texts).forEach(function (k) { keys[k] = texts[k]; });
      keys = bakPrefix(keys, APPKEY, BAKKEY);
      var ds = now.getFullYear() + '-' + ('0' + (now.getMonth() + 1)).slice(-2) + '-' + ('0' + now.getDate()).slice(-2);
      downloadText(JSON.stringify({ app: 'trening-otvorenia', kind: 'zaloha', v: 1, program: APP_VERSION, created: now.toISOString(), keys: keys }),
        'trening-otvorenia_zaloha_' + ds + '.json');
      var b = bakRead(); b.last = now.getTime(); bakWrite(b);
      var n = bakCount(bakPrefix(keys, BAKKEY, APPKEY));
      toast('Záloha je uložená v súbore trening-otvorenia_zaloha_' + ds + '.json (' + n.files + ' ' + plural(n.files, 'repertoár', 'repertoáre', 'repertoárov') +
        ', pokrok k ' + n.prog + '). Odlož si ho mimo prehliadača.', 9000);
      renderLib();
    });
  }
  function bakRestore(file) {
    var fr = new FileReader();
    fr.onload = function () {
      var obj = null;
      try { obj = JSON.parse(fr.result); } catch (e) { obj = null; }
      if (obj && obj.app === 'trening-otvorenia' && obj.recs && !obj.keys) {
        alert('Toto je export pokroku jedného súboru, nie záloha. Načítaj ho v karte Pokrok tlačidlom Importovať pokrok.'); return;
      }
      if (!obj || obj.app !== 'trening-otvorenia' || obj.kind !== 'zaloha' || !obj.keys || typeof obj.keys !== 'object') {
        alert('Tento súbor nie je záloha z Tréningu otvorenia.'); return;
      }
      var keys = bakPrefix(obj.keys, BAKKEY, APPKEY);
      var n = bakCount(keys), d = new Date(obj.created || 0);
      var when = isNaN(d.getTime()) || !obj.created ? '' : ' z ' + d.getDate() + '. ' + (d.getMonth() + 1) + '. ' + d.getFullYear();
      if (!confirm('Obnoviť zo zálohy' + when + '? Obsahuje ' + n.files + ' ' + plural(n.files, 'repertoár', 'repertoáre', 'repertoárov') + ' a pokrok k ' + n.prog +
        '. Všetko, čo si program pamätá v tomto prehliadači teraz, sa nahradí obsahom zálohy.')) return;
      var before = bakCollect(), bk = lsGet(BSTORE);          // pre prípad, že sa záloha do úložiska nezmestí
      var isText = function (k) { return !!TX.db && k.indexOf(TSTORE) === 0; };      // texty súborov idú do veľkého úložiska
      function wipe() { appKeys().forEach(lsDel); }
      function giveUp() {
        wipe();
        try { Object.keys(before).forEach(function (k) { localStorage.setItem(k, before[k]); }); if (bk != null) localStorage.setItem(BSTORE, bk); } catch (e3) { /* nič */ }
        alert('Zálohu sa nepodarilo obnoviť – do pamäte prehliadača sa nezmestila. Pôvodné údaje zostali.');
      }
      try {
        wipe();
        Object.keys(keys).forEach(function (k) { if (!isText(k)) localStorage.setItem(k, keys[k]); });
        var t = isNaN(d.getTime()) ? Date.now() : d.getTime();
        localStorage.setItem(BSTORE, JSON.stringify({ last: t, first: t }));
      } catch (e2) { giveUp(); return; }
      if (!TX.db) { location.reload(); return; }
      txRun('readwrite', function (o) {                       // všetko alebo nič: pri chybe zostanú pôvodné texty
        o.clear();
        Object.keys(keys).forEach(function (k) { if (isText(k)) o.put(keys[k], k.slice(TSTORE.length)); });
      }, function (ok) { if (ok) location.reload(); else giveUp(); });
    };
    fr.readAsText(file);
  }
  /* pripomienka: keď je čo zálohovať a posledná záloha (alebo začiatok tréningu) je staršia ako BAK_AFTER dní */
  function bakRemind() {
    var has = appKeys().some(function (k) { return k.indexOf(PSTORE) === 0 && (lsGet(k) || '').indexOf('"recs":{}') < 0; });
    if (!has) return;
    var b = bakRead(), now = Date.now();
    if (!b.first) { b.first = now; bakWrite(b); return; }
    var from = Math.max(b.last || 0, b.first);
    if (now - from < BAK_AFTER * LIB_DAY || now - (b.remind || 0) < BAK_AGAIN * LIB_DAY) return;
    b.remind = now; bakWrite(b);
    toast((b.last ? 'Posledná záloha je spred ' + Math.floor((now - b.last) / LIB_DAY) + ' dní.' : 'Tréning ešte nemá zálohu.') +
      ' Zálohu všetkých repertoárov a pokroku uložíš v Knižnici – tlačidlo Knižnica vpravo hore.', 12000);
  }

  function bindLibrary() {
    $('libBtn').addEventListener('click', libShow);
    $('fileInfo').addEventListener('click', libShow);
    $('libClose').addEventListener('click', libHide);
    $('libDialog').addEventListener('click', function (e) { if (e.target === this) libHide(); });
    $('libList').addEventListener('click', function (e) {
      var row = e.target.closest('.lib-row');
      if (!row) return;
      var r = LIBROWS[+row.dataset.i];
      if (!r) return;
      if (e.target.closest('[data-del]')) { libRemove(r.name); return; }
      if (e.target.closest('[data-load]') || (!r.file && !r.cur)) { $('libFile').click(); return; }
      libOpen(r.name, !!e.target.closest('[data-review]'));
    });
    $('libFile').addEventListener('change', function (e) {
      if (e.target.files && e.target.files[0]) readFile(e.target.files[0]);
      e.target.value = '';
    });
    $('bakSave').addEventListener('click', bakSave);
    $('bakFile').addEventListener('change', function (e) {
      if (e.target.files && e.target.files[0]) bakRestore(e.target.files[0]);
      e.target.value = '';
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && libIsOpen()) libHide(); });
    if (!WEB) window.addEventListener('storage', function (e) { if (!e.key || e.key.indexOf(APPKEY) === 0) txNames(function () { if (libIsOpen()) renderLib(); else updateLibBadge(true); }); });
  }
  /* ===================================================================
     KONTROLA REPERTOÁRA (karta Kontrola) – pre autora aj pre hráča, ktorý si nahral vlastné PGN
     =================================================================== */
  function renderCheck() {
    var box = $('check'), top = box.scrollTop;
    if (!S.data) { box.innerHTML = '<p class="welcome">Najprv načítaj PGN súbor.</p>'; return; }
    var col = S.settings.color, r = Repertoire.check(S.data, col), errs = 0, h = '';
    S.ck = r; r.items = [];
    S.data.chapters.forEach(function (c) { errs += c.errors.length; });
    function ref(node, ch) { r.items.push({ node: node, ch: ch }); return r.items.length - 1; }
    function kap(i) { return 'kap. ' + i; }
    function path(n) {                                       // posledné štyri polťahy pred pozíciou
      var a = [], x = n;
      while (x && x.parent && a.length < 4) { if (!x.isNull) a.unshift(x); x = x.parent; }
      return a.length ? (x && x.parent ? '\u2026 ' : '') + a.map(function (m, k) { return moveLabel(m, k === 0); }).join(' ') : 'začiatok kapitoly';
    }
    function confHtml(list) {
      return list.map(function (c) {
        return '<div class="ck-row"><button type="button" class="ck-pos" data-ck="' + ref(c.node, c.ch) + '" title="Ukázať pozíciu">' + esc(path(c.node)) + '</button><div class="ck-moves">' +
          c.moves.map(function (m) {
            return '<button type="button" class="ck-mv' + (m.taught ? ' on' : '') + '" data-ck="' + ref(m.node, m.ch) + '" title="' + (m.taught ? 'Tento ťah učí Učenie' : 'Tento ťah sa uzná, ale Učenie ho neučí') + '">' +
              esc(moveLabel(m.node, true)) + ' <span class="hint">' + kap(m.ch) + '</span></button>';
          }).join('') + '</div></div>';
      }).join('');
    }
    function sect(id, title, n, info, body) {
      return '<details class="ck-sect" id="' + id + '"' + (n ? ' open' : '') + '><summary><span class="ck-n ' + (n ? 'some' : 'zero') + '">' + (n || '\u2713') + '</span>' + title + '</summary>' +
        (n ? '<p class="hint">' + info + '</p>' + body : '<p class="hint">Nič sa nenašlo.</p>') + '</details>';
    }
    var hard = r.conflicts.filter(function (c) { return c.hard; }), soft = r.conflicts.filter(function (c) { return !c.hard; });
    var total = r.conflicts.length + r.gaps.length + r.empty.length;
    h += '<div class="ck-head"><b>Kontrola repertoára za ' + (col === 'w' ? 'bieleho' : 'čierneho') + '</b><p class="hint">Kontroluje sa celý súbor bez ohľadu na vybrané kapitoly. ' +
      'Klikni na pozíciu alebo ťah a uvidíš ho na šachovnici. Kontrola nehovorí, či je ťah dobrý – to ukáže Analýza.</p>' +
      (total ? '' : '<p class="tp-ok">Repertoár je úplný a bez rozporov.</p>') +
      (errs ? '<p class="tp-warn">Pri čítaní súboru sú aj upozornenia (' + errs + ') – tlačidlo Upozornenia hore.</p>' : '') + '</div>';
    h += sect('ckHard', 'Rozpory: na rôznych miestach sa učí iný ťah', hard.length,
      'V tej istej pozícii ťa súbor na jednom mieste učí jeden ťah a na inom druhý. Vyber si jeden, alebo druhému daj v PGN značku ?!.', confHtml(hard));
    h += sect('ckGaps', 'Línie bez odpovede: končia sa ťahom súpera', r.gaps.length,
      'Po poslednom ťahu súpera súbor nehovorí, čo máš hrať. Doplň svoj ťah, alebo posledný ťah súpera vynechaj.',
      '<div class="ck-gaps">' + r.gaps.map(function (g) {
        return '<button type="button" class="ck-pos" data-ck="' + ref(g.node, g.ch) + '"><span class="hint">' + kap(g.ch) + '</span> ' + esc(path(g.node)) + (g.marked ? ' <span class="hint">(tvoje ťahy sú tu len označené ako chybné)</span>' : '') + '</button>';
      }).join('') + '</div>');
    h += sect('ckSoft', 'Alternatívy: v jednej pozícii máš viac ťahov', soft.length,
      'Nemusí to byť chyba. Tréning uzná každý z nich, Učenie však učí len prvý (zelený) a pokračovanie po ostatných sa netrénuje.', confHtml(soft));
    h += sect('ckEmpty', 'Kapitoly bez otázky', r.empty.length,
      'Z týchto kapitol sa za túto farbu nič netrénuje.', '<div class="ck-gaps">' + r.empty.map(function (i) {
        var c = S.data.chapters[i - 1];
        return '<button type="button" class="ck-pos" data-ck="' + ref(c.root, i) + '"><span class="hint">' + kap(i) + '</span> ' + esc(dispText(c.name)) + '</button>';
      }).join('') + '</div>');
    box.innerHTML = h;
    box.scrollTop = top;
  }
  function bindCheck() {
    $('check').addEventListener('click', function (e) {
      var b = e.target.closest('[data-ck]'), it = b && S.ck && S.ck.items[+b.dataset.ck];
      if (!it) return;
      Array.prototype.forEach.call(this.querySelectorAll('.cur'), function (x) { x.classList.remove('cur'); });
      b.classList.add('cur');
      openChapter(it.ch, it.node, true);
      if (phone()) $('boardWrap').scrollIntoView({ block: 'center' });
    });
  }
  /* ===================================================================
     ANALÝZA MOTOROM – 3 najlepšie ťahy, nastaviteľná hĺbka
     =================================================================== */
  var ANA_DEPTHS = [18, 20, 26, 30];
  var AN = { on: false, forced: false, fen: null, handle: null, lines: {}, depth: 0, done: false, tok: 0, timer: null };

  function fmtEval2(cp) {
    if (cp === null || cp === undefined) return '\u2026';
    if (Math.abs(cp) >= 9000) {
      var m = Math.max(0, Math.round((10000 - Math.abs(cp)) / 10));
      return (cp > 0 ? '#' : '\u2212#') + m;
    }
    var v = (Math.abs(cp) / 100).toFixed(2).replace('.', ',');
    return cp > 0 ? '+' + v : (cp < 0 ? '\u2212' + v : '0,00');
  }

  /* pokračovanie z UCI do slovenskej/medzinárodnej notácie, s FEN po každom ťahu */
  function pvMoves(fen, pv, max) {
    var c = new Chess(fen), out = [];
    for (var i = 0; i < pv.length && i < max; i++) {
      var f = c.fen().split(' '), mn = +f[5], col = f[1];
      var mv = c.move({ from: pv[i].slice(0, 2), to: pv[i].slice(2, 4), promotion: pv[i][4] || undefined });
      if (!mv) break;
      out.push({ label: moveLabel({ san: mv.san, color: col, moveNumber: mn }, i === 0), fen: c.fen(), uci: pv[i] });
    }
    return out;
  }

  function anaVisible() { return (AN.on && T.mode === 'view') || AN.forced; }

  function anaRender() {
    var box = $('anaBox');
    if (!anaVisible()) { box.hidden = true; return; }
    box.hidden = false;
    var target = S.settings.anaDepth;
    var head = '<div class="ana-head"><b>Analýza</b> <span class="hint">Stockfish 19 · ' +
      (AN.fen ? (AN.done ? 'hĺbka ' + AN.depth + ' – hotovo' : 'hĺbka ' + (AN.depth || 0) + ' / ' + target) : '') + '</span>' +
      '<div class="seg small" id="anaDepth">' + ANA_DEPTHS.map(function (d) {
        return '<button data-v="' + d + '" class="' + (target === d ? 'on' : '') + '">' + d + '</button>';
      }).join('') + '</div>' + (AN.forced ? '' : '<button class="btn small" id="anaClose" title="Vypnúť analýzu">\u2715</button>') + '</div>';
    var body = '';
    if (!AN.fen) body = '<div class="ana-line hint">Žiadna pozícia.</div>';
    else if (Engine.state() === 'failed') body = '<div class="ana-line hint">Motor nie je dostupný. <button class="btn small" id="anaRetry">Skúsiť znova</button></div>';
    else {
      var ch = new Chess(AN.fen);
      if (ch.in_checkmate()) body = '<div class="ana-line"><b>Mat.</b></div>';
      else if (ch.in_stalemate()) body = '<div class="ana-line"><b>Pat.</b></div>';
      else {
        var seen = {};
        var keys = Object.keys(AN.lines).map(Number).sort(function (a, b) { return a - b; }).filter(function (k) {
          var l = AN.lines[k], m = l && l.pv[0];
          if (!m || seen[m]) return false;
          seen[m] = 1; return true;
        }).slice(0, 3);
        if (!keys.length) body = '<div class="ana-line hint">Motor počíta\u2026</div>';
        keys.forEach(function (k) {
          var l = AN.lines[k];
          var ev = Engine.whitePov(l.cp, AN.fen);
          var mv = pvMoves(AN.fen, l.pv, 12);
          body += '<div class="ana-line"><span class="ana-ev ' + (ev > 30 ? 'w' : (ev < -30 ? 'b' : '')) + '">' + fmtEval2(ev) + '</span><span class="ana-pv">' +
            mv.map(function (m, i) {
              return '<span class="apm' + (i === 0 ? ' first' : '') + '" data-fen="' + m.fen + '" data-uci="' + m.uci + '">' + esc(m.label) + '</span>';
            }).join(' ') + '</span></div>';
        });
      }
    }
    if (T.mode === 'view' && AN.fen && !AN.forced) {
      body += '<div class="ana-tip hint">' + (S.trial ? 'Klik na ťah v analýze ho pridá do skúšobného variantu.'
        : 'Potiahni figúrku a skús vlastný ťah – analýza ukáže, ako naň súper odpovie.') + '</div>';
    }
    box.innerHTML = head + body;
  }

  function anaStop() {
    clearTimeout(AN.timer);
    if (AN.handle && AN.handle.cancel) AN.handle.cancel();
    AN.handle = null;
  }

  /* nová pozícia na analýzu; force = rozbor po sparingu */
  function anaSetPosition(fen, force) {
    if (force !== undefined) AN.forced = !!force;
    if (!anaVisible()) { anaStop(); AN.fen = null; anaRender(); return; }
    if (fen === AN.fen && (AN.handle || AN.done)) { anaRender(); return; }
    anaStop();
    AN.fen = fen; AN.lines = {}; AN.depth = 0; AN.done = false;
    var tok = ++AN.tok;
    anaRender();
    if (!fen) return;
    var ch = new Chess(fen);
    if (ch.game_over()) { AN.done = true; anaRender(); return; }
    AN.timer = setTimeout(function () {
      if (tok !== AN.tok) return;
      var h = {};
      AN.handle = h;
      Engine.go(fen, {
        multipv: 3, depth: S.settings.anaDepth, handle: h, front: T.mode === 'view' || !!T.lana,
        onInfo: function (lines, k, d) {
          if (tok !== AN.tok) return;
          AN.lines = lines;
          if (k === 1) AN.depth = d;
          anaRender();
        }
      }).then(function (r) {
        if (tok !== AN.tok) return;
        AN.handle = null;
        if (r) { AN.done = true; AN.lines = r.lines; }
        anaRender();
      });
    }, 150);
  }

  /* pozícia, ktorú práve ukazuje Prehliadka */
  function viewFen() {
    if (!S.data) return null;
    if (S.trial) return trialFen();
    if (S.tempFen) return S.tempFen;
    if (S.mode === 'tree' && S.tnode) return S.tnode.fen;
    return S.node ? S.node.fen : null;
  }
  function anaPreview() {
    if (T.mode !== 'view') return;
    AN.forced = false;
    $('bAna').classList.toggle('on', AN.on);
    anaSetPosition(AN.on ? viewFen() : null);
  }

  function bindAnalysis() {
    AN.on = !!S.settings.anaOn;
    $('bAna').addEventListener('click', function () {
      AN.on = !AN.on;
      S.settings.anaOn = AN.on; save();
      if (AN.on && (Engine.state() === 'off' || Engine.state() === 'failed')) Engine.init();
      anaPreview();
    });
    Engine.onState(function (st) {                          // motor sa (znova) spustil – analýza začne hľadať
      if (st === 'ready' && AN.fen) { var f = AN.fen; AN.fen = null; anaSetPosition(f); }
      else if (st === 'failed' || st === 'loading') anaRender();
    });
    $('anaBox').addEventListener('click', function (e) {
      if (e.target.id === 'anaRetry') { Engine.init(); return; }
      var t = e.target;
      if (t.closest('#anaDepth') && t.dataset.v) {
        S.settings.anaDepth = +t.dataset.v; save();
        var f = AN.fen; AN.fen = null;
        anaSetPosition(f);
        return;
      }
      if (t.id === 'anaClose') { AN.on = false; S.settings.anaOn = false; save(); anaPreview(); return; }
      var m = t.closest('.apm');
      if (m && T.lana) {                                  // analýza počas učenia: zahrá ťahy až po kliknutý
        var ln = m.parentNode.querySelectorAll('.apm');
        for (var z = 0; z < ln.length; z++) {
          var u = ln[z].dataset.uci;
          if (!lanaMove(u.slice(0, 2), u.slice(2, 4), u[4], true)) break;
          if (ln[z] === m) break;
        }
        lanaShow();
        return;
      }
      if (m && T.mode === 'view' && S.data) {               // ťahy z analýzy až po kliknutý sa zahrajú na šachovnici
        var line = m.parentNode.querySelectorAll('.apm');
        for (var q = 0; q < line.length; q++) {
          if (!applyUci(line[q].dataset.uci)) break;
          if (line[q] === m) break;
        }
        afterApply();
        return;
      }
      if (m && T.ana && T.mode === 'spar') {
        // v rozbore: ťahy z analýzy sa pridajú do skúšobného variantu až po klikanú pozíciu
        var c = new Chess(T.fen), target = m.dataset.fen, pvEls = m.parentNode.querySelectorAll('.apm');
        for (var i = 0; i < pvEls.length; i++) {
          var fenBefore = c.fen();
          var moves = c.moves({ verbose: true }), found = null;
          for (var j = 0; j < moves.length && !found; j++) {
            var c2 = new Chess(fenBefore); c2.move(moves[j]);
            if (c2.fen() === pvEls[i].dataset.fen) found = moves[j];
          }
          if (!found) break;
          anaUserMove(found.from, found.to);
          c = new Chess(T.fen);
          if (pvEls[i] === m) break;
        }
      }
    });
    anaRender();
  }

  /* ===================================================================
     HVIEZDIČKY, SKÚŠKA KAPITOLY, POSTUPNÉ ODOMYKANIE
     ★ naučená: každý tvoj ťah kapitoly aspoň raz správne na prvý pokus
     ★ skúška: skúška kapitoly bez jedinej chyby
     ★ zvládnutá: všetky tvoje ťahy kapitoly na úrovni 3 a vyššej
     =================================================================== */
  var EX = { chapter: null, total: 0 };
  var LOCK_SVG = '<svg class="lock" viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M4 7V5a4 4 0 0 1 8 0v2h1v7H3V7h1zm2 0h4V5a2 2 0 0 0-4 0v2z" fill="currentColor"/></svg>';

  function examStore() { var m = pgLoad().meta; return m.exam || (m.exam = {}); }
  /* Skúška patrí k obsahu kapitoly, nie k jej číslu: pri zázname je odtlačok kapitoly – 32 najmenších odtlačkov jej pozícií.
     Z dvoch odtlačkov sa dá odhadnúť, akú časť pozícií majú kapitoly spoločnú. Keď autor kapitoly presunie, premenuje alebo
     mierne upraví, záznam prejde ku kapitole s najväčšou zhodou; pri zhode pod polovicu je to iná kapitola. */
  var SKETCH_MIN = Repertoire.SKETCH_MIN, chapterSketch = Repertoire.sketch, sketchMatch = Repertoire.sketchMatch;      // výpočet je v repertoire.js, používa ho aj prehľad pre trénerov
  /* list: záznamy { i: pôvodné číslo kapitoly, s: odtlačok }; vráti pre každý číslo kapitoly v otvorenom PGN alebo 0 */
  function examTargets(list) {
    var pairs = [], out = list.map(function () { return 0; }), used = {};
    [true, false].forEach(function (same) {                   // najprv nezmenené kapitoly: tie netreba porovnávať s ostatnými
      list.forEach(function (e, k) {
        if (out[k]) return;
        chapters().some(function (c) {
          if (used[c.index] || chapterSketch(c) !== e.s || (same && c.index !== e.i)) return false;
          out[k] = c.index; used[c.index] = 1;
          return true;
        });
      });
    });
    list.forEach(function (e, k) {
      if (!out[k]) chapters().forEach(function (c) {
        if (used[c.index]) return;
        var m = sketchMatch(e.s, chapterSketch(c));
        if (m >= SKETCH_MIN) pairs.push({ k: k, c: c.index, m: m, same: e.i === c.index ? 1 : 0 });
      });
    });
    pairs.sort(function (a, b) { return b.m - a.m || b.same - a.same || a.k - b.k || a.c - b.c; });
    pairs.forEach(function (p) { if (!out[p.k] && !used[p.c]) { out[p.k] = p.c; used[p.c] = 1; } });
    return out;
  }
  /* po načítaní PGN: záznamy skúšok sa priradia ku kapitolám podľa obsahu; čo nikam nepatrí, odloží sa do examOld */
  function examAlign() {
    var m = pgLoad().meta, ex = m.exam || {}, old = m.examOld || [], ch = chapters(), changed = false, list = [];
    Object.keys(ex).forEach(function (i) {
      var e = ex[i], c = ch[i - 1];
      if (!e.s && c) { e.s = chapterSketch(c); changed = true; }           // záznam zo staršej verzie: platí číslo kapitoly
      if (e.s) list.push({ i: +i, s: e.s, e: e });
    });
    if (!list.length && !old.length) return;
    if (!old.length && list.every(function (x) { return ch[x.i - 1] && chapterSketch(ch[x.i - 1]) === x.s; })) { if (changed) pgSave(); return; }
    old.forEach(function (e) { list.push({ i: 0, s: e.s, e: e }); });
    var to = examTargets(list), nex = {}, nold = [];
    list.forEach(function (x, k) {
      if (to[k]) { nex[to[k]] = x.e; x.e.s = chapterSketch(ch[to[k] - 1]); } else nold.push(x.e);
    });
    m.exam = nex;
    if (nold.length) m.examOld = nold.slice(-100); else delete m.examOld;
    pgSave();
  }
  function examPassed(i) { var e = pgLoad().meta.exam; return !!(e && e[i] && e[i].p); }

  function chapterStars(i) {
    var keys = chapterKeys(i);
    if (!keys.length) return null;
    var recs = pgLoad().recs, now = Date.now();
    var learned = keys.every(function (k) { var r = recs[k]; return !!r && r.n - r.e >= 1; });
    var mastered = keys.every(function (k) { return Progress.isMastered(recs[k], now); });
    var exam = examPassed(i);
    var sm = Progress.summarize(keys, recs, now);
    return { learned: learned, exam: exam, mastered: mastered, n: (learned ? 1 : 0) + (exam ? 1 : 0) + (mastered ? 1 : 0), total: keys.length, sm: sm };
  }
  function starsHtml(st) {
    var s = '';
    for (var k = 0; k < 3; k++) s += '<i class="' + (k < st.n ? 'on' : '') + '">\u2605</i>';
    function mark(b) { return b ? '\u2713' : '\u2013'; }
    var tip = mark(st.learned) + ' naučená   ' + mark(st.exam) + ' skúška bez chyby   ' + mark(st.mastered) + ' zvládnutá' +
      ' · zvládnuté ťahy: ' + st.sm.mastered + ' z ' + st.total + ' (' + st.sm.pct + ' %)';
    return '<span class="stars" title="' + tip + '">' + s + '</span>';
  }

  /* zamknuté kapitoly (len pri zapnutom odomykaní): v rámci vybraných kapitol je odomknutá prvá
     bez zvládnutej skúšky a všetky pred ňou; rozpracovaná kapitola zostáva odomknutá */
  function lockedSet() {
    var out = {};
    if (!S.settings.unlock || !S.data) return out;
    var recs = pgLoad().recs, open = true;
    chapters().forEach(function (c) {
      if (!isSelected(c.index)) return;
      var keys = chapterKeys(c.index);
      if (!keys.length) return;
      var passed = examPassed(c.index);
      if (!open && !passed && !keys.some(function (k) { return !!recs[k]; })) out[c.index] = true;
      if (!passed) open = false;
    });
    return out;
  }
  function lockedCount() { return Object.keys(lockedSet()).length; }
  function lockNote() {
    var n = lockedCount();
    if (!n) return '';
    return '<p class="tp-note lockn">' + LOCK_SVG + ' Zamknuté kapitoly: ' + n + '. Ďalšia sa odomkne, keď zvládneš skúšku predošlej kapitoly (režim Skúška).</p>';
  }

  /* ---------- úvodná obrazovka skúšky ---------- */
  function renderExamSetup(h) {
    var lk = lockedSet();
    var rows = chapters().filter(function (c) { return isSelected(c.index) && chapterKeys(c.index).length; });
    var total = 0, got = 0;
    var body = rows.map(function (c) {
      var st = chapterStars(c.index), e = (pgLoad().meta.exam || {})[c.index];
      total += 3; got += st.n;
      var act = lk[c.index]
        ? '<span class="hint">' + LOCK_SVG + ' zamknutá</span>'
        : '<button class="btn small' + (st.exam ? '' : ' primary') + '" data-exam="' + c.index + '">' + (st.exam ? 'Znova' : 'Začať') + '</button>';
      var info = st.exam ? 'zvládnutá ' + fmtDay(e.p) : (e && e.n ? 'pokusov: ' + e.n : st.total + ' ' + plural(st.total, 'ťah', 'ťahy', 'ťahov'));
      return '<tr class="' + (lk[c.index] ? 'locked' : '') + '"><td class="num">' + c.index + '</td><td class="nm">' + esc(dispText(c.name)) + '</td>' +
        '<td>' + starsHtml(st) + '</td><td class="hint">' + info + '</td><td class="act">' + act + '</td></tr>';
    }).join('');
    h += '<div class="tp-facts"><div><b>' + rows.filter(function (c) { return examPassed(c.index); }).length + ' / ' + rows.length + '</b>zvládnutých skúšok</div>' +
      '<div><b>' + got + ' / ' + total + '</b>hviezdičiek</div></div>';
    if (!rows.length) h += '<p class="tp-warn">Vo vybraných kapitolách nie je žiadny tvoj ťah. Skontroluj farbu, kapitoly a rozsah ťahov vľavo.</p>';
    else h += '<table class="pg-ch exam-list">' + body + '</table>';
    h += '<p class="tp-note" style="margin-top:12px">Hviezdičky za kapitolu: prvá za <b>naučenú</b> (každý tvoj ťah aspoň raz správne na prvý pokus), ' +
      'druhá za <b>skúšku bez chyby</b>, tretia za <b>zvládnutú</b> (všetky ťahy na úrovni 3 a vyššej). Tretia sa môže stratiť, keď ťahy dlho neopakuješ.</p>';
    $('trainPanel').innerHTML = h;
    setMsg('Vyber kapitolu a klikni na Začať.', 'info');
    $('trainNote').hidden = true;
    drawBoard(PGNParser.DEFAULT_FEN, null, [], []);
    $('boardTitle').textContent = MODE_NAMES.exam;
    $('turnInfo').hidden = true;
    updateTrainButtons();
  }
  function fmtDay(k) { var d = String(k || '').split('-'); return d.length === 3 ? (+d[2]) + '. ' + (+d[1]) + '. ' + d[0] : ''; }

  /* ---------- skúška ---------- */
  function examStart(i) {
    if (!S.data || lockedSet()[i]) return;
    var o = baseOpts();
    o.selected = [i];
    var plan = Repertoire.build(S.data, o), seen = {}, q = [];
    plan.lines.forEach(function (L) {
      var first = true;
      L.questions.forEach(function (qi) {
        var key = pKey(L.nodes[qi].parent.fen);
        if (seen[key]) return;
        seen[key] = 1;
        q.push({ line: L, i: qi, key: key, kind: 'test', cont: !first });
        first = false;
      });
    });
    if (!q.length) return;
    T.plan = plan;
    EX.chapter = i; EX.total = q.length;
    startSession(q);
  }

  function examFinish() {
    stopSession();
    var st = T.stats, i = EX.chapter, ch = chapters()[i - 1];
    var errs = T.log.filter(function (e) { return e.kind !== 'ok'; });
    var complete = st.asked >= EX.total, pass = complete && !errs.length;
    var before = lockedSet(), ex = examStore(), was = examPassed(i);
    var rec = ex[i] || (ex[i] = { p: null, n: 0 });
    rec.n = (rec.n || 0) + 1;
    if (pass && !rec.p) rec.p = dayKey();
    rec.s = chapterSketch(ch);
    pgSave();
    PC.selSig = null;
    var h = '<div class="tp-title">Skúška – kapitola ' + i + '</div><p class="tp-note">' + esc(dispText(ch.name)) + '</p>';
    h += '<div class="spar-res ' + (pass ? 'ok' : 'bad') + '">' + (pass ? '\u2713 Skúška zvládnutá' : '\u2717 Skúška nezvládnutá') + '</div>';
    h += '<div class="scores"><div><span>Správne na prvý pokus</span><b>' + st.firstOk + ' / ' + EX.total + '</b></div>' +
      '<div><span>Hviezdičky kapitoly</span><b class="small">' + starsHtml(chapterStars(i)) + '</b></div></div>';
    if (!complete) h += '<p class="tp-info">Skúšku si ukončil pred koncom. Na zvládnutie treba prejsť všetky ťahy bez chyby.</p>';
    else if (!pass) h += '<p class="tp-info">Na zvládnutie treba všetky ťahy správne na prvý pokus. Precvič si chyby a skús to znova.</p>';
    else h += '<p class="tp-info">Všetky ťahy správne na prvý pokus.' + (was ? '' : ' Kapitola získala hviezdičku za skúšku.') + '</p>';
    if (errs.length) {
      h += '<div class="sect">Ťahy, ktoré nevyšli (' + errs.length + ') – klikni a uvidíš pozíciu</div><ul class="answers errs">' + errs.map(function (e, k) {
        return '<li class="bad" data-err="' + k + '"><span class="ic">\u2717</span>' + esc(moveLabel(e.node, true)) +
          (e.wrong.length ? ' <span class="hint">(tvoj ťah: ' + esc(e.wrong.join(', ')) + ')</span>' : '') + '</li>';
      }).join('') + '</ul>';
    }
    h += '<p class="tp-note">Body v skúške: <b>' + st.points + '</b>.</p>' + ptsNote('exam', ptsBest('exam', st.points));
    var after = lockedSet(), opened = Object.keys(before).filter(function (k) { return !after[k]; });
    var next = null;
    chapters().forEach(function (c) {
      if (!next && c.index > i && isSelected(c.index) && chapterKeys(c.index).length && !examPassed(c.index) && !after[c.index]) next = c.index;
    });
    h += '<div class="tp-buttons">' +
      (pass && next ? '<button class="btn primary" data-exam="' + next + '">Skúška kapitoly ' + next + '</button>' : '') +
      (!pass ? '<button class="btn primary" data-exam="' + i + '">Skúsiť znova</button>' : '') +
      (errs.length ? '<button class="btn" id="fErr">Precvičiť chyby</button>' : '') +
      '<button class="btn" id="exList">Zoznam kapitol</button><button class="btn" id="fView">' + backText() + '</button></div>';
    $('trainPanel').innerHTML = h;
    T.finishErrs = errs;
    setMsg(pass ? 'Skúška kapitoly ' + i + ' je zvládnutá.' : 'Skúška nevyšla: ' + st.firstOk + ' z ' + EX.total + ' na prvý pokus.', pass ? 'ok' : 'bad');
    $('boardTitle').textContent = 'Skúška – výsledok';
    $('turnInfo').textContent = '';
    if (pass && !was) toast('Skúška zvládnutá: kapitola ' + i);
    opened.forEach(function (k) { toast('Odomknutá kapitola ' + k); });
    mvCheckCleared();
    checkBadges({ perfect: st.asked >= 20 && st.firstOk === st.asked });
    refreshProgressViews();
    updateTrainButtons();
  }

  function bindStars() {
    $('unlockSeq').checked = !!S.settings.unlock;
    $('unlockSeq').addEventListener('change', function (e) {
      if (T.active) { e.target.checked = !!S.settings.unlock; return; }
      S.settings.unlock = e.target.checked;
      save();
      trainSettingsChanged();
    });
    $('trainPanel').addEventListener('click', function (e) {
      var t = e.target, b = t.closest('[data-exam]');
      if (b && !T.active) {
        if (T.mode !== 'exam') { T.mode = 'exam'; syncModeSeg(); }
        examStart(+b.dataset.exam);
        return;
      }
      if (t.id === 'exList') renderSetup();
    });
    $('notation').addEventListener('click', function (e) {
      var b = e.target.closest('#examHere');
      if (!b || b.disabled) return;
      var i = +b.dataset.ch;
      setMode('exam');
      if (T.mode === 'exam') examStart(i);
    });
  }

  /* ===================================================================
     SKÚŠOBNÝ VARIANT V PREHLIADKE
     Vlastný ťah mimo repertoáru: analýza motorom ukáže najlepšie odpovede.
     Ďalej sa dá ťahať za obe strany.
     =================================================================== */
  var TR_TOK = 0;

  function trialFen() { var t = S.trial; return t.idx ? t.moves[t.idx - 1].fen : t.startFen; }
  function boardFen() { return T.mode === 'view' ? viewFen() : T.fen; }
  function exitTrial() { if (S.trial) { S.trial = null; TR_TOK++; } }

  /* ťahy z PGN v danej pozícii repertoáru */
  function repMovesAt(base, mode) {
    if (!base) return [];
    var kids = mode === 'tree' ? base.children : uniqueKids(base);
    return kids.filter(function (k) { return k.uci && k.uci !== '--'; });
  }

  /* zahrá ťah na šachovnici Prehliadky; v repertoári sa po ňom posunie, inak vznikne skúšobný variant */
  function applyUci(uci) {
    var fen = boardFen();
    if (!fen) return false;
    var c = new Chess(fen), mn = +fen.split(' ')[5];
    var mv = c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || undefined });
    if (!mv) return false;
    var u = mv.from + mv.to + (mv.promotion || '');
    var t = S.trial;
    if (t && t.idx === 0 && t.base) {                      // späť v pozícii repertoáru: ťah z PGN zruší variant
      var hit0 = repMovesAt(t.base, t.baseMode).filter(function (k) { return k.uci === u; })[0];
      if (hit0) { exitTrial(); if (S.mode === 'tree') S.tnode = hit0; else S.node = hit0; return true; }
    }
    if (!t && !S.tempFen) {
      var base = S.mode === 'tree' ? S.tnode : S.node;
      var hit = repMovesAt(base, S.mode).filter(function (k) { return k.uci === u; })[0];
      if (hit) { if (S.mode === 'tree') S.tnode = hit; else S.node = hit; return true; }
      t = S.trial = { base: base, baseMode: S.mode, startFen: fen, moves: [], idx: 0 };
    } else if (!t) {                                         // z pozície z poznámky
      t = S.trial = { base: null, baseMode: S.mode, startFen: S.tempFen, moves: [], idx: 0 };
      S.tempFen = null;
    }
    var nx = t.moves[t.idx];
    if (nx && nx.uci === u) { t.idx++; return true; }
    t.moves.splice(t.idx);
    t.moves.push({ san: mv.san, uci: u, from: mv.from, to: mv.to, fen: c.fen(), color: mv.color, moveNumber: mn });
    t.idx++;
    return true;
  }

  function afterApply() {
    var t = S.trial;
    if (t && !AN.on) {                                       // pri ťahu mimo repertoáru sa analýza zapne sama
      AN.on = true; S.settings.anaOn = true; save();
      if (Engine.state() === 'off' || Engine.state() === 'failed') Engine.init();
    }
    showPosition();
  }

  function viewMove(from, to, promoP) {
    var fen = boardFen(), c = new Chess(fen), p = c.get(from);
    var promo = p && p.type === 'p' && (to[1] === '8' || to[1] === '1') ? (promoP || 'q') : '';
    if (!applyUci(from + to + promo)) { showPosition0(); return; }
    afterApply();
  }

  /* ---------- zobrazenie ---------- */
  function renderTrialView() {
    var t = S.trial, fen = trialFen(), lm = t.idx ? t.moves[t.idx - 1] : null;
    $('tempBack').hidden = false;
    $('tempBack').textContent = 'Späť do repertoáru';
    $('turnInfo').hidden = true;
    $('boardWrap').classList.add('temp');
    drawBoard(fen, lm ? [lm.from, lm.to] : null, [], []);
    $('boardTitle').textContent = 'Mimo repertoáru · ' + (lm ? 'po ' + moveLabel(lm, true) + ' · ' : '') + 'na ťahu ' + sideName(fen.split(' ')[1]);
    renderTrialInfo();
    updateNavButtons();
  }
  function renderTrialInfo() {
    var t = S.trial;
    if (!t || T.mode !== 'view') return;
    var src = !t.base ? 'z pozície v poznámke' : (t.baseMode === 'tree' ? 'zo stromu variantov' : 'z kapitoly ' + (S.chapter ? S.chapter.index : ''));
    var h = '<div class="tr-head">Skúšobný variant mimo repertoáru <span class="hint">' + src + '</span></div>';
    h += '<div class="tr-moves">' + t.moves.map(function (m, k) {
      return '<span class="mv' + (k + 1 === t.idx ? ' cur' : '') + '" data-tr="' + (k + 1) + '">' + esc(moveLabel(m, k === 0)) + '</span>';
    }).join(' ') + '</div>';
    h += '<p class="hint">Ťahaj ďalej za obe strany. Najlepšie odpovede ukazuje analýza vpravo hore. Šípky \u2190 \u2192 prechádzajú variant, Esc alebo Späť do repertoáru ho zruší.</p>';
    $('commentBox').innerHTML = h;
  }

  function trialClick(e) {
    var t = S.trial;
    if (!t) return false;
    var a = e.target.closest('[data-tr]');
    if (a) { t.idx = +a.dataset.tr; showPosition(); return true; }
    return false;
  }

  /* ===================================================================
     WEB: pokrok v databáze (sachovytrening.eu, tabuľky otvorenia_postup a otvorenia_hrac)
     Úložisko prehliadača zostáva pracovnou kópiou; na server sa posiela len to, čím sa líši.
     Pri každej pozícii vyhráva novší záznam, preto poradie zápisov z rôznych zariadení nevadí.
     =================================================================== */
  var SY = { ver: null, recs: {}, meta: '', days: {}, badges: {}, timer: null, busy: false, fails: 0, last: 0, base: null, pickT: 0, ready: false, shown: '' };
  var SY_WAIT = 10000, SY_START = 8000, SY_LEAVE = 60000;      // zápis najviac raz za 10 s; na začiatku sa čaká najviac 8 s; limit zápisu pri odchode

  function syCanon(x) {                                        // databáza mení poradie kľúčov, porovnáva sa preto zoradené
    if (Array.isArray(x)) return '[' + x.map(syCanon).join(',') + ']';
    if (x && typeof x === 'object') return '{' + Object.keys(x).filter(function (k) { return x[k] !== undefined; }).sort().map(function (k) { return JSON.stringify(k) + ':' + syCanon(x[k]); }).join(',') + '}';
    return JSON.stringify(x === undefined ? null : x);
  }
  /* kým načítaný repertoár nie je, pokrok sa číta pod jeho stálym označením */
  function syWith(fn) {
    var f = S.fileName; S.fileName = WEB.rep.kluc;
    try { return fn(); } finally { S.fileName = f; }
  }
  function syUserOk() { var u = typeof getCurrentUser === 'function' ? getCurrentUser() : null; return !!u && u.id === WEB.user; }   // v inej karte sa mohol prihlásiť niekto iný

  /* ---------- zlúčenie stavu zo servera do prehliadača ---------- */
  function syMaxInto(to, from) { Object.keys(from || {}).forEach(function (k) { if ((from[k] || 0) > (to[k] || 0)) to[k] = from[k]; }); }
  function syExam(m, sm) {
    var ex = m.exam || (m.exam = {}), old = m.examOld || [];
    function put(e, i) {
      var all = Object.keys(ex).map(function (k) { return ex[k]; }).concat(old);
      var hit = all.filter(function (x) { return e.s ? x.s === e.s : x === ex[i]; })[0];
      if (hit) { hit.p = hit.p && e.p ? (hit.p < e.p ? hit.p : e.p) : hit.p || e.p || null; hit.n = Math.max(hit.n || 0, e.n || 0); }
      else if (i && !ex[i]) ex[i] = e;
      else if (e.s) old.push(e);                               // kapitola má iné číslo – priradí ju examAlign podľa obsahu
    }
    Object.keys(sm.exam || {}).forEach(function (i) { put(sm.exam[i], i); });
    (sm.examOld || []).forEach(function (e) { put(e, 0); });
    if (old.length) m.examOld = old.slice(-100);
    if (!Object.keys(ex).length) delete m.exam;
  }
  /* body do rebríčka: dnešné pozície sa spoja, pri každej platí vyšší počet; vymazanie pokroku ich nemení */
  function syRank(m, sm) {
    var a = m.rb, b = sm.rb, rb = !a ? b : !b ? a : a.d === b.d ? { d: a.d, k: {} } : a.d > b.d ? a : b, body = {}, sum = 0;
    if (a && b && a.d === b.d) { syMaxInto(rb.k, a.k); syMaxInto(rb.k, b.k); }
    syMaxInto(body, m.body); syMaxInto(body, sm.body);
    if (rb) { Object.keys(rb.k).forEach(function (k) { sum += rb.k[k]; }); if (sum > (body[rb.d] || 0)) body[rb.d] = sum; }
    return { rb: rb, body: Object.keys(body).length ? body : null };
  }
  function syMerge(recsIn, metaIn, days, badges) {
    var sm = JSON.parse(JSON.stringify(metaIn || {})), d = pgFresh(), m = d.meta, rank = syRank(m, sm);
    var wl = m.vymaz || 0, ws = sm.vymaz || 0, wipe = Math.max(wl, ws);
    if (ws > wl) {                                             // pokrok bol vymazaný na inom zariadení
      var v0 = m.vyber; m = d.meta = sm;
      if (v0 && (!m.vyber || v0.t > m.vyber.t)) m.vyber = v0;
      if (!m.day) { m.day = ''; m.newCount = 0; }
    } else if (ws === wl) {
      syExam(m, sm);
      if (sm.pts) { var pt = m.pts || (m.pts = { d: {}, b: {} }); syMaxInto(pt.d, sm.pts.d); syMaxInto(pt.b, sm.pts.b); }
      if (sm.sprint) syMaxInto(m.sprint || (m.sprint = {}), sm.sprint);
      if (sm.nl && m.nl && (sm.nl.d > m.nl.d || (sm.nl.d === m.nl.d && sm.nl.n > m.nl.n))) m.nl = sm.nl;       // nové línie: platí zariadenie, kde ich dnes začal viac
      if (sm.day && sm.day === m.day) m.newCount = Math.max(m.newCount || 0, sm.newCount || 0);
      else if (sm.day && sm.day === todayStr()) { m.day = sm.day; m.newCount = sm.newCount || 0; }
    }
    if (sm.vyber && (!m.vyber || sm.vyber.t > m.vyber.t)) { m.vyber = sm.vyber; if (m.vyber.color) m.color = m.vyber.color; }
    Object.keys(sm).forEach(function (k) { if (m[k] === undefined && ws >= wl) m[k] = sm[k]; });
    if (rank.rb) m.rb = rank.rb;
    if (rank.body) m.body = rank.body;
    if (wipe) Object.keys(d.recs).forEach(function (k) { if (d.recs[k].s <= wipe) delete d.recs[k]; });
    Object.keys(recsIn || {}).forEach(function (k) {
      var r = recsIn[k], cur = d.recs[k];
      if (r.s > wipe && (!cur || r.s > cur.s)) d.recs[k] = r;
    });
    pgSave();
    if (days || badges) {
      var mv = mvLoad();
      Object.keys(days || {}).forEach(function (k) {
        var a = days[k], b = mv.days[k];
        mv.days[k] = b ? { a: Math.max(a.a || 0, b.a || 0), c: !!(a.c || b.c) } : { a: a.a || 0, c: !!a.c };
      });
      Object.keys(badges || {}).forEach(function (k) { mv.badges[k] = badges[k]; });
      mvSave();
    }
  }
  function syKnow(recs, meta, ver) {                           // čo má server – podľa toho sa počíta, čo treba poslať
    SY.recs = {};
    Object.keys(recs || {}).forEach(function (k) { SY.recs[k] = recs[k].s; });
    SY.meta = syCanon(meta || {}); SY.ver = ver;
  }
  function syAfterMerge() {
    if (!S.data) return;
    examAlign(); PC.selSig = null;
    var v = pgLoad().meta.vyber;
    if (SY.ready && v && v.t > SY.pickT && T.mode === 'view' && !T.active) {        // výber zmenený na inom zariadení
      syApplyPick(v);
      S.settings.selected = S.settings.selected.filter(function (i) { return trainable().some(function (c) { return c.index === i; }); });
      SY.pickT = v.t; SY.base = syCanon(syPick());
      syncSettingsUI(); applyRangeChange();
    }
    updateStreakChip();
    if (!T.active) refreshProgressViews(); else updateReviewBadge();
    if (!T.active && T.mode !== 'view' && ($('tStart') || $('tGoLearn'))) renderSetup();      // úvod režimu ukazuje počty podľa pokroku
  }

  /* ---------- čítanie zo servera ---------- */
  function syPull() {
    if (!syUserOk()) return Promise.reject(new Error('prihlásený je iný používateľ'));
    return sbFetch('rpc/otvorenia_nacitaj', { method: 'POST', body: JSON.stringify({ p_repertoar: WEB.rep.kluc }) }).then(function (r) {
      syWith(function () { syMerge(r.zaznamy, r.meta, r.dni, r.odznaky); });
      syKnow(r.zaznamy, r.meta, r.verzia);
      SY.days = {}; Object.keys(r.dni || {}).forEach(function (k) { SY.days[k] = syCanon(r.dni[k]); });
      mvOther(r.vlastne);
      SY.badges = {}; Object.keys(r.odznaky || {}).forEach(function (k) { SY.badges[k] = 1; });
      SY.last = Date.now();
      syAfterMerge();
    });
  }

  /* ---------- zápis na server ---------- */
  /* prehľad pre zoznam repertoárov: prebraté, zvládnuté a koľko pozícií z vybraných kapitol príde na rad v ktorý deň */
  function syPrehlad(d) {
    if (!S.data || !SY.ready) return;
    var seen = {}, rada = {}, p = selPlan();
    trainable().forEach(function (c) { chapterKeys(c.index).forEach(function (k) { seen[k] = 1; }); });
    var sm = Progress.summarize(Object.keys(seen), d.recs, Date.now());
    if (p) p.pool.forEach(function (q) { var r = d.recs[q.key]; if (r) { var k = dayKey(new Date(r.d)); rada[k] = (rada[k] || 0) + 1; } });
    var last = 0;
    Object.keys(d.recs).forEach(function (k) { if (d.recs[k].s > last) last = d.recs[k].s; });      // posledný tréning: na rozdiel od času zápisu sa nemení len otvorením
    d.meta.prehlad = { trenoval: last, spolu: sm.total, prebrate: sm.seen, zvladnute: sm.mastered, rada: rada };
  }
  function syDiff() {
    return syWith(function () {
      var d = pgFresh(); syPrehlad(d);
      var mv = mvLoad(), x = { recs: {}, days: {}, badges: {}, meta: d.meta, metaC: syCanon(d.meta), n: 0 };
      Object.keys(d.recs).forEach(function (k) { if (d.recs[k].s !== SY.recs[k]) { x.recs[k] = d.recs[k]; x.n++; } });
      Object.keys(mv.days).forEach(function (k) { if (syCanon(mv.days[k]) !== SY.days[k]) { x.days[k] = mv.days[k]; x.n++; } });
      Object.keys(mv.badges).forEach(function (k) { if (!SY.badges[k]) { x.badges[k] = mv.badges[k]; x.n++; } });
      if (x.metaC !== SY.meta) x.n++;
      return x;
    });
  }
  function syBody(x) {
    return { p_repertoar: WEB.rep.kluc, p_verzia: SY.ver, p_zaznamy: x.recs, p_meta: x.meta, p_dni: x.days, p_odznaky: x.badges, p_spolu: S.data ? syTotal() : null };
  }
  function syTotal() { var seen = {}; trainable().forEach(function (c) { chapterKeys(c.index).forEach(function (k) { seen[k] = 1; }); }); return Object.keys(seen).length; }
  function syPush() {
    clearTimeout(SY.timer); SY.timer = null;
    if (SY.busy) { SY.again = true; return; }
    SY.busy = true; SY.again = false;
    var more = false;
    (SY.ver === null || SY.stale ? syPull().then(function () { SY.stale = false; }) : Promise.resolve()).then(function () {
      var x = syDiff();
      if (!x.n) return null;
      if (!syUserOk()) throw new Error('prihlásený je iný používateľ');
      var body = JSON.stringify(syBody(x));                    // odoslaný stav – odpovede počas zápisu pôjdu v ďalšom
      var sent = { r: {}, d: {}, b: Object.keys(x.badges) };
      Object.keys(x.recs).forEach(function (k) { sent.r[k] = x.recs[k].s; });
      Object.keys(x.days).forEach(function (k) { sent.d[k] = syCanon(x.days[k]); });
      return sbFetch('rpc/otvorenia_uloz', { method: 'POST', body: body }).then(function (r) {
        Object.keys(sent.d).forEach(function (k) { SY.days[k] = sent.d[k]; });
        sent.b.forEach(function (k) { SY.badges[k] = 1; });
        SY.last = Date.now();
        if (r.ok) {
          SY.conf = 0;
          Object.keys(sent.r).forEach(function (k) { SY.recs[k] = sent.r[k]; });
          SY.meta = x.metaC; SY.ver = r.verzia;
        } else {                                               // medzitým zapísalo iné zariadenie: zlúčiť a poslať znova
          syWith(function () { syMerge(r.zaznamy, r.meta); });
          syKnow(r.zaznamy, r.meta, r.verzia);
          syAfterMerge();
          SY.conf = (SY.conf || 0) + 1; more = SY.conf < 5;      // poistka: nikdy sa neposiela dokola
          if (!more) { SY.conf = 0; throw new Error('stav na serveri sa stále mení'); }
        }
      });
    }).then(function () {
      SY.busy = false; SY.fails = 0; syState('');
      if (more) syPush(); else if (SY.again) syTouch();
    }, function (e) {
      SY.busy = false; SY.fails++;
      console.warn('Pokrok sa zatiaľ neuložil na server:', e);
      syState('Neuložené na server');
      syTouch(Math.min(300000, 15000 * Math.pow(2, SY.fails - 1)));
    });
  }
  function syTouch(ms) {                                       // zmena pokroku: zapíše sa o chvíľu, viac zmien naraz
    if (!WEB || !SY.ready || SY.timer) return;
    SY.timer = setTimeout(syPush, ms || SY_WAIT);
  }
  function syLeave() {                                         // odchod zo stránky: to, čo sa ešte neposlalo
    if (!SY.ready || !syUserOk()) return;
    var x = syDiff(), size = function (o) { return new Blob([JSON.stringify(o)]).size; };
    if (!x.n) return;
    var sig = SY.ver + '|' + x.metaC + syCanon(x.recs) + syCanon(x.days);
    if (sig === SY.left) return;
    var b = syBody(x);
    if (size(b) > SY_LEAVE) { b.p_verzia = null; b.p_meta = {}; }          // aspoň pozície; zvyšok sa pošle pri ďalšom otvorení
    if (size(b) > SY_LEAVE) return;
    SY.left = sig; SY.stale = true;                            // odpoveď už nepríde – po návrate sa stav načíta znova
    sbZapisPriOdchode('rpc/otvorenia_uloz', b);
  }
  function syGo(e) {                                           // tlačidlo Repertoáre: zoznam má ukázať aj poslednú odpoveď, preto sa najprv dokončí zápis (najviac 2,5 s)
    if (e.ctrlKey || e.metaKey || e.shiftKey || !SY.ready || SY.fails || !syDiff().n) return;
    e.preventDefault();
    var url = this.href, t0 = Date.now();
    syPush();
    (function wait() { if (SY.fails || Date.now() - t0 > 2500 || (!SY.busy && !syDiff().n)) location.href = url; else setTimeout(wait, 60); })();
  }
  function syBack() {                                          // návrat na stránku: medzitým mohol hráč trénovať inde
    if (!SY.ready || (!SY.stale && Date.now() - SY.last < 60000)) return;
    SY.stale = true; syPush();
  }
  function syState(t) {
    if (SY.shown === t) return;
    SY.shown = t;
    var el = $('syncNote');
    el.hidden = !t; el.textContent = t;
    el.title = t ? 'Pokrok je zatiaľ len v tomto prehliadači. Program ho odošle sám, hneď ako to pôjde. Kliknutím to skúsiš hneď.' : '';
  }

  /* ---------- výber kapitol a farba: na každom zariadení rovnaké, platí posledná zmena ---------- */
  function syPick() {
    var s = S.settings, all = trainable().length;
    return { selected: s.selected.length === all ? 'vsetky' : s.selected.slice(), color: s.color, mvFrom: s.mvFrom, mvTo: s.mvTo };
  }
  function sySettings() {                                      // volá sa pri každom uložení nastavenia
    if (!SY.ready) return;
    var p = syPick(), c = syCanon(p);
    if (c === SY.base) return;
    SY.base = c; p.t = SY.pickT = Date.now();
    pgFresh().meta.vyber = p; pgSave();
  }
  function syApplyPick(v) {
    var s = S.settings;
    if (v.selected === 'vsetky') { s.selected = []; for (var i = 1; i <= 2000; i++) s.selected.push(i); }
    else if (Array.isArray(v.selected)) s.selected = v.selected.slice();
    if (v.color === 'w' || v.color === 'b') s.color = v.color;
    s.mvFrom = v.mvFrom || null; s.mvTo = v.mvTo || null;
  }

  /* začiatok: počká sa na server (najviac 8 s), potom sa pokračuje s tým, čo je v prehliadači */
  function syStart() {
    return new Promise(function (done) {
      var t = setTimeout(done, SY_START);
      syPull().then(function () { clearTimeout(t); done(); }, function (e) { clearTimeout(t); console.warn('Pokrok sa zo servera nenačítal:', e); done(); });
    });
  }
  function syReady(known) {                                    // repertoár je načítaný
    SY.ready = true; updateStreakChip();
    var p = syPick(); SY.base = syCanon(p);
    var m = pgLoad().meta;
    if (m.vyber) SY.pickT = m.vyber.t;
    if (known && !m.vyber) { p.t = SY.pickT = 1; m.vyber = p; pgSave(); }  // výber z verzie bez databázy; každá skutočná voľba má prednosť
    if (SY.ver === null) { syState('Neuložené na server'); syTouch(5000); }
    else if (syDiff().n) syTouch(1000);
    window.addEventListener('pagehide', syLeave);
    document.addEventListener('visibilitychange', function () { if (document.hidden) syLeave(); else syBack(); });
    window.addEventListener('online', function () { if (SY.fails || SY.ver === null) syPush(); });
    $('syncNote').addEventListener('click', syPush);
  }
  /* ===================================================================
     ČO DNES – karta Dnes: jeden hlavný krok podľa stavu (opakovanie → skúška → ďalšia kapitola)
     Kým hráč nemá skúšku zo všetkých základných kapitol, ponúkajú sa len tie; potom aj zvyšné.
     =================================================================== */
  var TD = { other: null, at: 0 };

  /* slabé miesta pre kartu Dnes: pozície, v ktorých hráč už chyboval a ešte ich nemá upevnené */
  function weakList() {
    var p = selPlan(), recs = pgLoad().recs;
    return p ? p.pool.filter(function (q) { var r = recs[q.key]; return !!r && r.e > 0 && r.l < 3; }) : [];
  }
  function todayState() {
    var recs = pgLoad().recs, all = trainable().filter(function (c) { return chapterKeys(c.index).length; }), lk = lockedSet();
    var x = { rc: reviewCounts(), any: false, exam: [], next: null, base: null, baseDone: false, left: 0, weak: weakList().length };
    all.forEach(function (c) {
      var ks = chapterKeys(c.index);
      c.td = { n: ks.length, seen: ks.filter(function (k) { return !!recs[k]; }).length, learned: ks.every(function (k) { var r = recs[k]; return !!r && r.n - r.e >= 1; }), exam: examPassed(c.index) };
      if (c.td.seen) x.any = true;
    });
    var base = all.filter(isBaseCh);
    if (base.length && base.length < all.length) {
      x.base = { n: base.length, seen: base.filter(function (c) { return c.td.seen === c.td.n; }).length, exam: base.filter(function (c) { return c.td.exam; }).length };
      x.baseDone = x.base.exam === base.length;
    }
    x.exam = all.filter(function (c) { return c.td.learned && !c.td.exam && !lk[c.index]; });
    x.unsel = all.filter(function (c) { return !isSelected(c.index); });
    /* poradie na učenie: základ, potom vybrané kapitoly, nakoniec nevybrané; rozrobená kapitola má prednosť */
    var rest = all.filter(function (c) { return c.td.seen < c.td.n && !lk[c.index]; }), isB = function (c) { return isBaseCh(c); }, sel = function (c) { return isSelected(c.index); };
    var pools = x.base && !x.baseDone ? [rest.filter(isB)] : [rest.filter(sel), rest];
    var fp = fullPlan(), st = fp ? startedChapters(fp, recs) : {};
    x.started = st;
    pools.forEach(function (p) {
      if (x.next || !p.length) return;
      x.next = p.filter(function (c) { return st[c.index]; })[0] || p.filter(function (c) { return c.td.seen > 0 && c.td.seen * 2 >= c.td.n; })[0] || p[0];
    });
    x.left = rest.length;
    return x;
  }

  function tdRow(cls, title, text, btns) {
    return '<div class="td-row ' + cls + '"><div class="td-txt"><b>' + title + '</b>' + (text ? '<span>' + text + '</span>' : '') + '</div>' + (btns ? '<div class="td-btn">' + btns + '</div>' : '') + '</div>';
  }
  function renderToday() {
    var el = $('today');
    if (!S.data) { el.innerHTML = '<p class="welcome">Najprv načítaj PGN súbor.</p>'; return; }
    var x = todayState(), rows = [], main = false, d = dayAll(dayKey()) || { a: 0, c: false }, s = streak();
    function btn(act, text, i) { var p = !main; main = true; return '<button class="btn' + (p ? ' primary' : '') + '" data-td="' + act + '"' + (i ? ' data-i="' + i + '"' : '') + '>' + text + '</button>'; }
    function nm(c) { return 'kapitola ' + c.index + ' · ' + esc(dispText(c.name)); }
    var h = '<div class="td-head"><h3>Čo dnes</h3><span class="td-goal' + (s.today ? ' ok' : '') + '">' +
      (s.today ? '\u2713 Dnešný cieľ je splnený · ' + d.a + ' ' + plural(d.a, 'odpoveď', 'odpovede', 'odpovedí') : 'Dnešný cieľ: ' + d.a + ' z 10 odpovedí') + '</span></div>';

    if (x.rc.due) rows.push(tdRow('', 'Zopakuj, čo je dnes na rade', x.rc.due + ' ' + plural(x.rc.due, 'pozícia', 'pozície', 'pozícií') + ' vo vybraných kapitolách', btn('review', 'Opakovať (' + x.rc.due + ')')));
    else if (x.any) rows.push(tdRow('done', '\u2713 Opakovanie máš hotové', esc(nextDueText()), ''));

    if (x.exam.length) rows.push(tdRow('', 'Urob skúšku', nm(x.exam[0]) + (x.exam.length > 1 ? '; pripravené na skúšku ' + plural(x.exam.length, 'je', 'sú', 'je') + ' ' + x.exam.length + ' ' + plural(x.exam.length, 'kapitola', 'kapitoly', 'kapitol') : ''),
      btn('exam', 'Skúška', x.exam[0].index)));

    if (x.base && x.baseDone && x.left) rows.push(tdRow('gold', '\u2605 Základ máš zvládnutý', 'Pridaj ďalšie kapitoly. Ešte ' + plural(x.left, 'zostáva', 'zostávajú', 'zostáva') + ' ' + x.left + '; pridávať ich môžeš po jednej alebo naraz.',
      x.unsel.length ? '<button class="btn" data-td="all">Pridať všetky</button>' : ''));

    if (x.next) {
      var c = x.next, part = c.td.seen > 0 && (!!x.started[c.index] || c.td.seen * 2 >= c.td.n), nw = c.td.n - c.td.seen;      // pár spoločných ťahov z inej kapitoly ešte nie je rozrobená kapitola
      rows.push(tdRow('', !x.any ? 'Nauč sa prvú kapitolu' : part ? 'Dokonči rozrobenú kapitolu' : 'Nauč sa ďalšiu kapitolu',
        nm(c) + ' (' + nw + ' ' + plural(nw, 'nový ťah', 'nové ťahy', 'nových ťahov') + ')' +
        (!x.any && x.base ? '. Začíname základom: ' + x.base.n + ' ' + plural(x.base.n, 'najdôležitejšia kapitola', 'najdôležitejšie kapitoly', 'najdôležitejších kapitol') + ', ostatné pridáš neskôr.' : ''),
        btn('learn', part ? 'Pokračovať' : 'Učiť sa', c.index)));
    } else if (x.base && !x.baseDone && !x.exam.length) rows.push(tdRow('info', 'Základ si už prešiel celý', 'Keď si ťahy upevníš opakovaním, ponúkne sa skúška.', ''));

    if (!x.rc.due && x.weak >= 5) rows.push(tdRow('', 'Precvič slabé miesta', x.weak + ' ' + plural(x.weak, 'pozícia', 'pozície', 'pozícií') + ', v ' + plural(x.weak, 'ktorej', 'ktorých', 'ktorých') + ' si už chyboval a ešte nie sú upevnené', btn('weak', 'Precvičiť')));
    if (!main) rows.push(tdRow('info', 'Na dnes máš hotovo', 'Ak chceš pokračovať, vyber si režim hore, napríklad Šprint alebo Celý variant.', ''));
    h += rows.join('');

    if (x.base && !x.baseDone) h += '<div class="td-base"><div><b>Základ repertoára</b> <span class="hint">naučené ' + x.base.seen + ' z ' + x.base.n + ' · skúšky ' + x.base.exam + ' z ' + x.base.n + '</span></div>' +
      '<div class="pbar"><div class="good" style="width:' + Math.round(100 * x.base.exam / x.base.n) + '%"></div></div><p class="hint">Keď zvládneš skúšku zo všetkých základných kapitol, program ti ponúkne zvyšné.</p></div>';
    if (WEB || OWN) h += '<p class="td-other">\uD83C\uDFC6 ' + rbLink('Rebríček') + ' · dnes máš ' + rbToday() + ' ' + plural(rbToday(), 'bod', 'body', 'bodov') + '</p>';
    h += '<div id="tdOther">' + otherHtml() + '</div>';
    el.innerHTML = h;
    otherLoad();
  }

  /* ---------- web: čo čaká v ostatných repertoároch ---------- */
  function otherHtml() {
    if (!TD.other || !TD.other.length) return '';
    return '<p class="td-other">Na opakovanie máš aj: ' + TD.other.map(function (o) { return '<a href="otvorenia.html?r=' + encodeURIComponent(o.kluc) + '&amp;opakovat=1">' + esc(o.nazov) + ' (' + o.due + ')</a>'; }).join(', ') + '</p>';
  }
  function otherLoad() {
    if (!(WEB || OWN) || Date.now() - TD.at < 300000) return;
    TD.at = Date.now();
    sbFetch('rpc/otvorenia_zoznam', { method: 'POST', body: '{}' }).then(function (r) {
      var t = dayKey();
      TD.other = (r || []).filter(function (o) { return !(WEB && o.kluc === WEB.rep.kluc) && o.nahraty && o.prehlad; }).map(function (o) {
        var n = 0, rada = o.prehlad.rada || {};
        Object.keys(rada).forEach(function (k) { if (k <= t) n += +rada[k] || 0; });
        return { kluc: o.kluc, nazov: o.nazov, due: n };
      }).filter(function (o) { return o.due > 0; });
      if ($('tdOther')) $('tdOther').innerHTML = otherHtml();
    }, function () { TD.at = 0; });
  }

  /* ---------- spustenie kroku ---------- */
  function todayClick(e) {
    var b = e.target.closest('[data-td]');
    if (!b || !S.data) return;
    var act = b.dataset.td, i = +b.dataset.i;
    if (act === 'all') { setSelected(trainable().map(function (c) { return c.index; })); showChapterRange(); toast('Na tréning sú vybrané všetky kapitoly.'); return; }
    if (act === 'review') { setMode('review'); T.dueOnly = true; startSession(); return; }
    if (act === 'weak') {
      var wl = weakList().slice(0, 500).map(function (q) { return { line: q.line, i: q.i, key: q.key, kind: 'test' }; });
      setMode('random'); T.punish = false; startSession(shuffle(wl).slice(0, 20)); return;
    }
    if (act === 'exam') { setMode('exam'); examStart(i); return; }
    if (act === 'learn') {
      /* úplný začiatok a vybrané všetko: vyberie sa len základ, aby opakovanie neponúkalo kapitoly, ktoré majú prísť neskôr */
      var fresh = !Object.keys(pgLoad().recs).length, base = baseList();
      if (fresh && base.length && S.settings.selected.length === trainable().length) { setSelected(base); showChapterRange(); }
      if (!isSelected(i)) { setSelected(S.settings.selected.concat(i)); showChapterRange(); }
      setMode('learn'); T.only = [i]; startSession();
    }
  }
  function backText() { return S.tab === 'today' ? 'Späť na Čo dnes' : 'Späť na prehliadku'; }
  /* ===================================================================
     VLASTNÉ OTVORENIA na sachovytrening.eu (OWN)
     Súbor PGN, jeho názov, kapitoly, pozície aj chyby zostávajú v prehliadači hráča – program tu beží ako samostatný súbor.
     Na server ide JEDINÁ vec: za každý deň počet odpovedí a body do rebríčka (funkcia otvorenia_vlastne_zapis, skript 34).
     Nič iné sa odtiaľto posielať nesmie.
     =================================================================== */
  var OW = { key: OWN ? 'otvorenia.' + OWN.user + '.vlbody' : '', known: {}, timer: null, busy: false, fails: 0, ready: false, left: '' };
  var OW_WAIT = 10000;

  /* { d: { deň: { o: odpovedí, b: bodov } }, rb: { d: deň, k: { odtlačok pozície: 1 } } } – odtlačky zostávajú tu, server ich nedostane.
     Je mimo zálohy: záloha požičaná inému hráčovi mu nesmie priniesť cudzie body. */
  function owLoad() {
    var x = null;
    try { x = JSON.parse(localStorage.getItem(OW.key) || 'null'); } catch (e) { x = null; }
    if (!x || !x.d) x = { d: {}, rb: null };
    return x;
  }
  function owSave(x) {
    Object.keys(x.d).sort().slice(0, -31).forEach(function (k) { delete x.d[k]; });
    try { localStorage.setItem(OW.key, JSON.stringify(x)); } catch (e) { /* nič */ }
    owTouch();
  }
  function owDay(x) { var k = dayKey(); return x.d[k] || (x.d[k] = { o: 0, b: 0 }); }
  function owAnswer() { var x = owLoad(); owDay(x).o++; owSave(x); owMark(); }
  function owMark() { try { localStorage.setItem('otvorenia.' + OWN.user + '.posledneVl', String(Date.now())); } catch (e) { /* nič */ } }      // z menu sa otvorí posledný tréning
  function owPoints(key, n) {                                  // tá istá pozícia dá body raz za deň, aj keď je vo viacerých súboroch
    var x = owLoad(), t = dayKey(), h = Repertoire.hash(key).toString(36);
    if (!x.rb || x.rb.d !== t) x.rb = { d: t, k: {} };
    if (x.rb.k[h]) return 0;
    x.rb.k[h] = 1; owDay(x).b += n; owSave(x);
    return n;
  }
  function owToday() { var d = owLoad().d[dayKey()]; return d ? d.b : 0; }

  function owDiff() {
    var x = owLoad(), out = {};
    Object.keys(x.d).forEach(function (k) { var a = x.d[k], b = OW.known[k]; if (a.o > 0 && (!b || a.o !== b.o || a.b !== b.b)) out[k] = { o: a.o, b: a.b }; });
    return out;
  }
  function owPush() {
    clearTimeout(OW.timer); OW.timer = null;
    if (OW.busy) return;
    if (!owUserOk()) return;
    var d = owDiff();
    if (OW.ready && !Object.keys(d).length) return;
    OW.busy = true;
    sbFetch('rpc/otvorenia_vlastne_zapis', { method: 'POST', body: JSON.stringify({ p_dni: d }) }).then(function (r) {
      Object.keys(d).forEach(function (k) { OW.known[k] = d[k]; });
      OW.busy = false; OW.fails = 0; OW.ready = true;
      mvOther(r && r.dni);
      if (S.data && S.tab === 'today' && T.mode === 'view') renderToday();
      owNote('');
      if (Object.keys(owDiff()).length) owTouch();
    }, function (e) {
      OW.busy = false; OW.fails++;
      console.warn('Body z vlastných otvorení sa zatiaľ neodoslali:', e);
      if (Object.keys(d).length) owNote('Body zatiaľ neodoslané');
      owTouch(Math.min(300000, 15000 * Math.pow(2, OW.fails - 1)));
    });
  }
  function owUserOk() { var u = typeof getCurrentUser === 'function' ? getCurrentUser() : null; return !!u && u.id === OWN.user; }
  function owTouch(ms) { if (!OW.timer) OW.timer = setTimeout(owPush, ms || OW_WAIT); }
  function owLeave() {
    var d = owDiff(), sig = JSON.stringify(d);
    if (sig === '{}' || sig === OW.left || !owUserOk()) return;
    OW.left = sig;
    sbZapisPriOdchode('rpc/otvorenia_vlastne_zapis', { p_dni: d });
  }
  function owNote(t) {
    var el = $('syncNote');
    el.hidden = !t; el.textContent = t;
    el.title = t ? 'Tréning je uložený v tomto prehliadači. Body program odošle sám, hneď ako to pôjde.' : '';
  }
  var OWN_TEXT = 'Súbor, jeho názov, ťahy aj tvoj pokrok zostávajú len v tomto prehliadači. Nevidí ich tréner, admin ani iný hráč. ' +
    'Na sachovytrening.eu sa posiela len to, v ktorý deň si trénoval, koľko odpovedí si dal a koľko bodov si získal.';
  function owStart() {
    $('webBack').hidden = false; $('webMenu').hidden = false;
    $('fileInfo').textContent = 'Vlastné otvorenia – vyber súbor PGN.';
    $('notation').innerHTML = '<div class="welcome"><p><b>Trénuj zo svojho súboru PGN.</b></p><p>' + OWN_TEXT + '</p>' +
      '<p><label class="btn primary" for="fileInput">Načítať PGN</label></p>' +
      '<p class="hint">Preto tu pokrok neprejde na iné zariadenie sám. Zálohu všetkých svojich repertoárov uložíš a obnovíš v okne <b>Knižnica</b>; prenesieš ich ňou aj do iného počítača alebo mobilu.</p>' +
      '<p class="hint">Na cudzom alebo spoločnom počítači vlastné súbory radšej nenačítavaj – zostali by v ňom.</p></div>';
    $('commentBox').innerHTML = '';
    var note = document.createElement('p');
    note.className = 'hint own-note'; note.textContent = OWN_TEXT;
    $('libList').parentNode.insertBefore(note, $('libList'));
    window.addEventListener('pagehide', owLeave);
    document.addEventListener('visibilitychange', function () { if (document.hidden) owLeave(); else { OW.left = ''; owTouch(500); } });
    window.addEventListener('online', function () { if (OW.fails) owPush(); });
    $('syncNote').addEventListener('click', owPush);
    document.addEventListener('click', function (e) {          // rebríček má ukázať aj posledné body: najprv sa dokončí zápis (najviac 2 s)
      var l = e.target.closest && e.target.closest('a[data-go]'), t0 = Date.now();
      if (!l || e.ctrlKey || e.metaKey || e.shiftKey || !Object.keys(owDiff()).length) return;
      e.preventDefault(); owPush();
      (function wait() { if (OW.fails || Date.now() - t0 > 2000 || (!OW.busy && !Object.keys(owDiff()).length)) location.href = l.href; else setTimeout(wait, 60); })();
    });
    owPush();
  }
  /* repertoár je načítaný: prvé je Čo dnes; prehliadač sa požiada, aby údaje sám nemazal */
  function owLoaded(review) {
    if (!S.data) return;
    owMark();
    if (!review && T.mode === 'view') switchTab('today');
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () { /* nič */ }); } catch (e) { /* nič */ }
  }


  /* ---------- štart ---------- */
  /* pokrok alebo séria zapísané z inej karty prehliadača: čísla na obrazovke sa obnovia */
  window.addEventListener('storage', function (e) {
    if (e.key && e.key !== PSTORE + S.fileName && e.key !== MSTORE) return;
    PG.checked = 0;
    if (!S.data) return;
    if (T.active) { updateReviewBadge(); updateStreakChip(); } else refreshProgressViews();
  });
  /* program nechaný otvorený cez noc: po návrate k nemu platia počty na nový deň */
  document.addEventListener('visibilitychange', function () { if (!document.hidden && LIBDUE && LIBDUE.day !== todayStr() && !T.active) updateReviewBadge(); });
  document.addEventListener('contextmenu', function (e) { e.preventDefault(); });   // pravé tlačidlo myši vypnuté
  bind();
  bindTrain();
  bindAnalysis();
  bindLibrary();
  $('today').addEventListener('click', todayClick);
  bindCheck();
  Engine.init();
  var stored = loadStore();
  if (stored && stored.settings) {
    for (var k in stored.settings) if (Object.prototype.hasOwnProperty.call(S.settings, k)) S.settings[k] = stored.settings[k];
  }
  syncSettingsUI();
  drawBoard(PGNParser.DEFAULT_FEN, null, [], []);
  updateNavButtons();
  /* Posledný otvorený súbor: text je v knižnici; v údajoch zo starších verzií (do 1.6) bol priamo pri nastavení –
     pri prvom otvorení sa presunie do knižnice. */
  if (WEB) {                                                // web: repertoár sa stiahne zo servera, knižnica a zálohy tu nie sú
    var webInfo = $('fileInfo');
    $('webBack').hidden = false; $('webMenu').hidden = false;
    $('notation').innerHTML = '<div class="welcome"><p>Načítavam repertoár\u2026</p></div>';
    $('commentBox').innerHTML = '';
    webInfo.innerHTML = 'Načítavam repertoár\u2026';
    $('webBack').addEventListener('click', syGo);
    document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[data-go]'); if (a) syGo.call(a, e); });      // odkazy, ktoré majú ukázať aj poslednú odpoveď
    Promise.all([WEB.pgn, syStart()]).then(function (all) {
      var known = !!stored && stored.fileName === WEB.rep.kluc;    // už ho mal otvorený: platí jeho výber kapitol a nastavenie
      var pick = syWith(function () { return pgLoad().meta.vyber; });
      if (pick) {
        if (!known) { S.settings.chapter = 1; S.settings.flip = false; }
        syApplyPick(pick); known = true;
      }               // výber kapitol je na každom zariadení rovnaký
      if (known) S.fileName = WEB.rep.kluc;
      loadPgn(all[0].replace(/^\uFEFF/, ''), WEB.rep.kluc, !known);
      if (S.data) syReady(known);
      if (S.data) switchTab('today');                              // prvé, čo hráč vidí, je Čo dnes
      if (S.data && WEB.opakovat) setMode('review');
    }).catch(function (e) {
      webInfo.innerHTML = '<b>Repertoár sa nenačítal.</b>';
      $('notation').innerHTML = '<div class="welcome"><p><b>Repertoár sa nepodarilo načítať.</b> Skontroluj pripojenie na internet a skús to znova. Pokrok zostal uložený.</p>' +
        '<p><button class="btn primary" id="webAgain">Skúsiť znova</button></p></div>';
      $('webAgain').onclick = function () { location.reload(); };
      console.error('Repertoár sa nenačítal:', e);
    });
    return;
  }
  if (OWN) owStart();
  var startName = stored && stored.fileName ? stored.fileName : '', startText = null;
  var older = !!stored && lsGet(LSTORE) == null;           // údaje sú zo staršej verzie programu
  if (stored && stored.pgn) { startText = stored.pgn; S.forceStore = true; if (!startName) startName = 'PGN'; }
  function startWith(text) {
    if (S.data) return;                                      // hráč medzitým načítal iný súbor
    if (text) {
      S.fileName = startName;
      loadPgnShown(text, startName, false);
    } else if (startName) {
      $('fileInfo').innerHTML = 'Naposledy: <b>' + esc(startName) + '</b> – súbor nie je uložený v prehliadači, načítaj ho znova. Pokrok zostal uložený.';
    }
  }
  if (startName) $('fileInfo').innerHTML = 'Načítavam <b>' + esc(startName) + '</b>\u2026';
  txOpen(function () {
    updateLibBadge(true);
    if (startText) startWith(startText);
    else if (startName) libText(startName, startWith);
  });
  if (older && !OWN) toast('Nové: Knižnica repertoárov. Program si teraz pamätá viac súborov PGN – klikni na tlačidlo Knižnica vpravo hore.', 12000);
  bakRemind();
})();

}
