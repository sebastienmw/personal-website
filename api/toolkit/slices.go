package toolkit

func Map[S, T any](in []S, mapFunc func(S) T) (out []T) {
	for _, v := range in {
		out = append(out, mapFunc(v))
	}
	return
}
