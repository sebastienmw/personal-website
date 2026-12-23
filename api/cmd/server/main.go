package main

import (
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

	port, portOk := os.LookupEnv("PORT")
	if !portOk {
		slog.Error("port not set")
		os.Exit(1)
	}
	photosUrl, photosUrlOk := os.LookupEnv("PHOTOS_URL")
	if !photosUrlOk {
		slog.Error("photosUrl not set")
		os.Exit(1)
	}

	slog.Info("starting server")

	srv := newServer(egCtx, port, photosUrl)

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

func newServer(appCtx context.Context, port, photosUrl string) http.Server {
	photoClient := photos.NewClient(appCtx, photosUrl)
	srv := transport.NewServer(&generated.DomainToApiImpl{}, photoClient)
	return http.Server{
		Handler: transport.NewRouter(srv),
		Addr:    ":" + port,
	}
}
