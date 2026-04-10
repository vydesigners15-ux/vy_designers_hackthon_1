import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e', paddingTop: 50 },

  // Board background
  boardBg: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    width: '100%', height: '100%', opacity: 0.45,
  },

  // Header
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 16, marginBottom: 8,
  },
  backBtn: {
    width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center', justifyContent: 'center',
  },
  backBtnText: { color: '#999', fontSize: 16, fontWeight: '600' },
  headerTitle: { color: '#e9b44c', fontSize: 20, fontWeight: '800' },
  turnBadge: {
    backgroundColor: 'rgba(255,255,255,0.08)', paddingHorizontal: 12,
    paddingVertical: 6, borderRadius: 10,
  },
  turnText: { color: '#ccc', fontSize: 13, fontWeight: '600' },

  // Player banner
  playerBanner: {
    marginHorizontal: 16, marginBottom: 8, paddingLeft: 12,
    paddingVertical: 6, borderLeftWidth: 4, backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 6, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingRight: 8,
  },
  playerName: { fontSize: 16, fontWeight: '700' },
  secretBtn: {
    backgroundColor: 'rgba(233,180,76,0.15)', paddingHorizontal: 10,
    paddingVertical: 5, borderRadius: 8,
  },
  secretBtnText: { color: '#e9b44c', fontSize: 11, fontWeight: '600' },

  sectionLabel: { color: '#999', fontSize: 12, fontWeight: '600', marginBottom: 6, marginLeft: 4 },

  // Tiki Stack — Visual Totem
  stackScroll: { flex: 1, marginBottom: 6 },
  stackContent: { alignItems: 'center', paddingVertical: 8 },
  totemColumn: { alignItems: 'center', width: '100%' },
  totemTiki: {
    flexDirection: 'row', alignItems: 'center', width: 260,
    marginBottom: -4,
    paddingVertical: 2, paddingHorizontal: 8,
    borderWidth: 2, borderColor: 'transparent', borderRadius: 8,
  },
  totemTikiTarget: {
    borderColor: '#e9b44c', backgroundColor: 'rgba(233,180,76,0.12)',
    borderRadius: 8,
  },
  totemPos: {
    width: 20, color: '#666', fontSize: 11, fontWeight: '700', textAlign: 'center',
  },
  totemImg: { width: 52, height: 64, marginHorizontal: 6 },
  totemName: { color: '#ccc', fontSize: 13, fontWeight: '600', flex: 1 },
  totemTap: { color: '#e9b44c', fontSize: 11, fontWeight: '700' },

  // Scores
  scoreRow: { flexDirection: 'row', paddingHorizontal: 12, marginBottom: 6 },
  scoreCard: {
    flex: 1, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 10,
    padding: 8, alignItems: 'center', flexDirection: 'row', marginRight: 6,
  },
  scoreCardActive: { borderWidth: 2, borderColor: '#e9b44c' },
  scoreDot: { width: 10, height: 10, borderRadius: 5, marginRight: 6 },
  scoreName: { color: '#ccc', fontSize: 11, fontWeight: '600', flex: 1 },
  scoreVal: { color: '#e9b44c', fontSize: 13, fontWeight: '700' },

  // Instruction bar
  instructionBox: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: 'rgba(233,180,76,0.1)', padding: 10, borderRadius: 8,
    marginHorizontal: 16, marginBottom: 6,
  },
  instructionText: { color: '#e9b44c', fontSize: 13, flex: 1 },
  cancelText: { color: '#ef9a9a', fontSize: 13, fontWeight: '600', marginLeft: 12 },

  // Uno-style card fan
  cardFan: {
    flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end',
    paddingBottom: 20, paddingTop: 8, paddingHorizontal: 20,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderTopLeftRadius: 20, borderTopRightRadius: 20,
  },
  unoCard: {
    width: 68, height: 100, borderRadius: 10, borderWidth: 2,
    alignItems: 'center', justifyContent: 'center', paddingVertical: 6,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3, shadowRadius: 4, elevation: 4,
  },
  unoCardIcon: { fontSize: 22, marginBottom: 2 },
  unoCardValue: { fontSize: 20, fontWeight: '800' },
  unoCardLabel: { color: '#999', fontSize: 8, fontWeight: '600', textAlign: 'center' },
  cardDisabled: { opacity: 0.3 },
  cardLabelDisabled: { color: '#555' },

  // Secret Card Modal
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center',
    alignItems: 'center', padding: 24,
  },
  modalContent: {
    backgroundColor: '#1a1a2e', borderRadius: 20, padding: 24,
    width: '100%', maxWidth: 340, borderWidth: 1, borderColor: '#333',
  },
  modalTitle: { color: '#e9b44c', fontSize: 20, fontWeight: '700', textAlign: 'center', marginBottom: 4 },
  modalSubtitle: { color: '#888', fontSize: 13, textAlign: 'center', marginBottom: 16 },
  secretRow: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 10,
    paddingHorizontal: 12, backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 10, marginBottom: 8,
  },
  secretTikiImg: { width: 30, height: 38, marginRight: 10, borderRadius: 3 },
  secretName: { color: '#e0e0e0', fontSize: 15, fontWeight: '600', flex: 1 },
  secretPts: { color: '#e9b44c', fontSize: 12, fontWeight: '600' },
  modalClose: {
    marginTop: 12, backgroundColor: '#e9b44c', paddingVertical: 12,
    borderRadius: 10, alignItems: 'center',
  },
  modalCloseText: { color: '#1a1a2e', fontSize: 15, fontWeight: '700' },

  // Handoff screen
  handoffContainer: {
    flex: 1, backgroundColor: '#1a1a2e', justifyContent: 'center',
    alignItems: 'center', padding: 32,
  },
  handoffImage: { width: 120, height: 150, marginBottom: 20 },
  handoffTitle: { color: '#999', fontSize: 18, marginBottom: 8 },
  handoffPlayer: { fontSize: 32, fontWeight: '800', marginBottom: 12 },
  handoffHint: { color: '#666', fontSize: 14, marginBottom: 32, textAlign: 'center' },
  handoffBtn: {
    backgroundColor: '#e9b44c', paddingVertical: 16, paddingHorizontal: 32,
    borderRadius: 14, width: '100%', alignItems: 'center',
  },
  handoffBtnText: { color: '#1a1a2e', fontSize: 16, fontWeight: '700' },
});
