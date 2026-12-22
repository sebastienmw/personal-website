package main

import (
	"cmp"
	"context"
	"errors"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/sebastienmw/personal-website/api/convert/generated"
	"github.com/sebastienmw/personal-website/api/photos"
	"github.com/sebastienmw/personal-website/api/transport"
	"golang.org/x/sync/errgroup"
)

func main() {
	slog.SetDefault(slog.New(slog.NewJSONHandler(os.Stdout, nil)))

	sigCtx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	eg, egCtx := errgroup.WithContext(sigCtx)

	srv := newServer(egCtx, os.Getenv("PORT"))

	eg.Go(func() error {
		err := srv.ListenAndServe()
		if errors.Is(err, http.ErrServerClosed) {
			return nil
		}
		return err
	})
	eg.Go(func() error {
		<-egCtx.Done()
		timeout, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()
		slog.Info("shutting down")
		return srv.Shutdown(timeout)
	})

	err := eg.Wait()
	if err != nil {
		slog.Error("server failed", "err", err)
		os.Exit(1)
	}
}

func newServer(appCtx context.Context, port string) http.Server {
	photoClient := photos.NewClient(appCtx, "https://photos.sebastienmw.co.uk/photos.json")
	srv := transport.NewServer(&generated.DomainToApiImpl{}, photoClient)
	return http.Server{
		Handler: transport.NewRouter(srv),
		Addr:    ":" + cmp.Or(port, "8080"),
	}
}
